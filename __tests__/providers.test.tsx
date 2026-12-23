import AsyncStorage from '@react-native-async-storage/async-storage';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Appearance, View } from 'react-native';

import { I18nProvider, useI18n } from '@/i18n/I18nProvider';
import { translate } from '@/i18n/translate';
import { SettingsProvider, useSettings } from '@/settings/SettingsProvider';
import { type AppSettings, SETTINGS_STORAGE_KEY } from '@/storage/settings';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';
import { darkColors, lightColors } from '@/theme/tokens';

import { AR_SETTINGS, renderWithProviders, seedSettings } from './test-utils';

function I18nOnly({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <I18nProvider>{children}</I18nProvider>
    </SettingsProvider>
  );
}

function ThemeOnly({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </SettingsProvider>
  );
}

describe('SettingsProvider — persistance et hydratation', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('hydrate les réglages enregistrés depuis AsyncStorage', async () => {
    await seedSettings({ ...AR_SETTINGS, themePreference: 'dark' });

    const { result } = await renderHook(() => useSettings(), { wrapper: SettingsProvider });

    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.settings).toEqual({ ...AR_SETTINGS, themePreference: 'dark' });
    expect(result.current.storageError).toBe(false);
  });

  it('retombe sur les valeurs par défaut si la lecture échoue, sans bloquer l’application', async () => {
    jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('stockage indisponible'));

    const { result } = await renderHook(() => useSettings(), { wrapper: SettingsProvider });

    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.settings.onboardingSeen).toBe(false);
    expect(result.current.settings.languageChosen).toBe(false);
    expect(result.current.storageError).toBe(true);
  });

  it('refuse la mise à jour quand l’écriture échoue (état inchangé)', async () => {
    const { result } = await renderHook(() => useSettings(), { wrapper: SettingsProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('quota dépassé'));
    let saved: boolean | undefined;
    await act(async () => {
      saved = await result.current.updateSettings({ themePreference: 'dark' });
    });

    expect(saved).toBe(false);
    expect(result.current.settings.themePreference).toBe('system');
    expect(result.current.storageError).toBe(true);
  });

  it('persiste une mise à jour valide et l’expose immédiatement', async () => {
    const { result } = await renderHook(() => useSettings(), { wrapper: SettingsProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    let saved: boolean | undefined;
    await act(async () => {
      saved = await result.current.updateSettings({ themePreference: 'dark' });
    });
    expect(saved).toBe(true);
    expect(result.current.settings.themePreference).toBe('dark');
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    const stored = JSON.parse(raw ?? '{}') as AppSettings;
    expect(stored.themePreference).toBe('dark');
  });
});

describe('ThemeProvider — préférence, mode système et thèmes', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    Appearance.setColorScheme('light');
  });

  afterEach(() => {
    Appearance.setColorScheme('unspecified');
  });

  it('suit le mode Système quand la préférence vaut « system »', async () => {
    await seedSettings({ language: 'fr', themePreference: 'system' });
    const { result } = await renderHook(() => useTheme(), { wrapper: ThemeOnly });
    await waitFor(() => expect(result.current.preference).toBe('system'));
    expect(result.current.scheme).toBe('light');
    expect(result.current.colors).toEqual(lightColors);
  });

  it('applique le thème sombre enregistré', async () => {
    await seedSettings({ language: 'fr', themePreference: 'dark' });
    const { result } = await renderHook(() => useTheme(), { wrapper: ThemeOnly });
    await waitFor(() => expect(result.current.preference).toBe('dark'));
    expect(result.current.scheme).toBe('dark');
    expect(result.current.colors).toEqual(darkColors);
  });

  it('bascule la préférence et la persiste', async () => {
    await seedSettings({ language: 'fr', themePreference: 'light' });
    const { result } = await renderHook(() => useTheme(), { wrapper: ThemeOnly });
    await waitFor(() => expect(result.current.scheme).toBe('light'));

    let saved: boolean | undefined;
    await act(async () => {
      saved = await result.current.setPreference('dark');
    });
    expect(saved).toBe(true);
    expect(result.current.scheme).toBe('dark');
    expect(result.current.preference).toBe('dark');
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    const stored = JSON.parse(raw ?? '{}') as AppSettings;
    expect(stored.themePreference).toBe('dark');
  });

  it('adapte la typographie à la langue arabe', async () => {
    await seedSettings({ ...AR_SETTINGS, themePreference: 'light' });
    const { result } = await renderHook(() => useTheme(), { wrapper: ThemeOnly });
    await waitFor(() =>
      expect(result.current.typography.bodyMd.fontFamily).toBe('Amiri_400Regular'),
    );
    expect(result.current.typography.displayLg.fontFamily).toBe('Amiri_700Bold');
  });
});

describe('I18nProvider — traduction et changement de langue', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    await seedSettings({ language: 'fr', languageChosen: false, themePreference: 'light' });
  });

  it('traduit en français avec interpolation', async () => {
    const { result } = await renderHook(() => useI18n(), { wrapper: I18nOnly });
    await waitFor(() => expect(result.current.language).toBe('fr'));
    expect(result.current.t('tabs.direct')).toBe('Direct');
    expect(result.current.t('common.timeHours', { n: 2 })).toBe('2 h');
    expect(result.current.isRTL).toBe(false);
  });

  it('aperçu arabe sans marquer la langue choisie ni recharger', async () => {
    const { result } = await renderHook(() => useI18n(), { wrapper: I18nOnly });
    await waitFor(() => expect(result.current.language).toBe('fr'));

    let previewResult: string | undefined;
    await act(async () => {
      previewResult = await result.current.setLanguage('ar', {
        markChosen: false,
        applyDirection: false,
      });
    });
    expect(previewResult).toBe('applied');
    expect(result.current.language).toBe('ar');
    expect(result.current.isRTL).toBe(true);
    expect(result.current.t('tabs.direct')).toBe(translate('ar', 'tabs.direct'));
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    const stored = JSON.parse(raw ?? '{}') as AppSettings;
    expect(stored.language).toBe('ar');
    expect(stored.languageChosen).toBe(false);
  });

  it('marque la langue choisie quand demandé', async () => {
    const { result } = await renderHook(() => useI18n(), { wrapper: I18nOnly });
    await waitFor(() => expect(result.current.language).toBe('fr'));

    await act(async () => {
      await result.current.setLanguage('ar', { applyDirection: false });
    });
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    const stored = JSON.parse(raw ?? '{}') as AppSettings;
    expect(stored.language).toBe('ar');
    expect(stored.languageChosen).toBe(true);
  });

  it('signale un échec de sauvegarde sans changer de langue', async () => {
    const { result } = await renderHook(() => useI18n(), { wrapper: I18nOnly });
    await waitFor(() => expect(result.current.language).toBe('fr'));

    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('écriture refusée'));
    let saveResult: string | undefined;
    await act(async () => {
      saveResult = await result.current.setLanguage('ar', {
        markChosen: false,
        applyDirection: false,
      });
    });
    expect(saveResult).toBe('save-failed');
    expect(result.current.language).toBe('fr');
  });
});

describe('rendu natif des providers (thème et RTL)', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('applique le thème sombre après hydratation', async () => {
    await seedSettings({ language: 'fr', themePreference: 'dark' });
    function Probe() {
      const { colors, scheme } = useTheme();
      return (
        <View
          testID="theme-probe"
          accessibilityLabel={scheme}
          style={{ backgroundColor: colors.surface }}
        />
      );
    }
    await renderWithProviders(<Probe />);
    await waitFor(() =>
      expect(screen.getByTestId('theme-probe')).toHaveStyle({ backgroundColor: '#101C19' }),
    );
    expect(screen.getByLabelText('dark')).toBeTruthy();
  });

  it('passe la direction RTL au niveau de l’écran arabe', async () => {
    await seedSettings(AR_SETTINGS);
    function Probe() {
      const { isRTL, language } = useI18n();
      return (
        <View
          testID="dir-probe"
          accessibilityLabel={`${language}-${isRTL ? 'rtl' : 'ltr'}`}
          style={{ direction: isRTL ? 'rtl' : 'ltr' }}
        />
      );
    }
    await renderWithProviders(<Probe />);
    await waitFor(() => expect(screen.getByTestId('dir-probe')).toHaveStyle({ direction: 'rtl' }));
    expect(screen.getByLabelText('ar-rtl')).toBeTruthy();
  });
});
