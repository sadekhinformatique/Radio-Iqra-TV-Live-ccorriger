import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, type RenderOptions, type RenderResult } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CatalogProvider } from '@/api/CatalogProvider';
import { StationProvider } from '@/api/StationProvider';
import { AudioProvider } from '@/audio/AudioProvider';
import { I18nProvider } from '@/i18n/I18nProvider';
import { LearningProvider } from '@/learning/LearningProvider';
import { DownloadsProvider } from '@/library/DownloadsProvider';
import { FavoritesProvider } from '@/library/FavoritesProvider';
import { PrayerProvider } from '@/prayer/PrayerProvider';
import { SettingsProvider } from '@/settings/SettingsProvider';
import { type AppSettings, SETTINGS_STORAGE_KEY } from '@/storage/settings';
import { ThemeProvider } from '@/theme/ThemeProvider';

export const FR_SETTINGS: AppSettings = {
  language: 'fr',
  languageChosen: true,
  onboardingSeen: true,
  themePreference: 'light',
};

export const AR_SETTINGS: AppSettings = {
  language: 'ar',
  languageChosen: true,
  onboardingSeen: true,
  themePreference: 'light',
};

/** Écrit des réglages dans le stockage mocké avant le montage des providers. */
export async function seedSettings(settings: Partial<AppSettings> & Pick<AppSettings, 'language'>) {
  await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({ ...FR_SETTINGS, ...settings }));
}

/** Même empilement de providers que la racine réelle de l'application. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <I18nProvider>
          <ThemeProvider>
            <StationProvider>
              <AudioProvider>
                <CatalogProvider>
                  <FavoritesProvider>
                    <DownloadsProvider>
                      <PrayerProvider>
                        <LearningProvider>{children}</LearningProvider>
                      </PrayerProvider>
                    </DownloadsProvider>
                  </FavoritesProvider>
                </CatalogProvider>
              </AudioProvider>
            </StationProvider>
          </ThemeProvider>
        </I18nProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
): Promise<RenderResult> {
  return render(ui, { wrapper: AppProviders, ...options });
}
