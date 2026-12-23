import AsyncStorage from '@react-native-async-storage/async-storage';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Alert, Share } from 'react-native';

import { ON_DEMAND_CACHE_KEY } from '@/api/cache';
import { applyLanguageDirection } from '@/i18n/direction';
import { FAVORITES_STORAGE_KEY, DOWNLOADS_STORAGE_KEY } from '@/storage/library';
import { SETTINGS_STORAGE_KEY, type AppSettings } from '@/storage/settings';
import { contactActionUrl, contactChannels } from '@/utils/contact';

import { resetFakeAudio } from './fakes/expo-audio';
import {
  downloadedFileExists,
  resetFakeDownloadFile,
  resolveFakeDownload,
  startDownload,
} from './fakes/download-file';
import { resetFakeNetwork } from './fakes/expo-network';
import { AR_SETTINGS, FR_SETTINGS, seedSettings } from './test-utils';

// Le rechargement natif n'existe pas en Jest : le sens appliqué est simulé,
// mais l'écriture de la langue et le rendu arabe restent réels.
jest.mock('@/i18n/direction', () => ({
  applyLanguageDirection: jest.fn(async () => 'unchanged'),
}));

async function storedSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
  if (raw === null) throw new Error('Réglages absents du stockage.');
  return JSON.parse(raw) as AppSettings;
}

/** Déclenche le bouton de confirmation de la dernière boîte de dialogue Alert. */
function confirmLastAlert(alertSpy: jest.SpiedFunction<typeof Alert.alert>): void {
  const buttons = alertSpy.mock.calls.at(-1)?.[2];
  const confirm = buttons?.find((button) => button.style !== 'cancel');
  if (!confirm?.onPress) throw new Error('Aucun bouton de confirmation dans la dernière alerte.');
  confirm.onPress();
}

beforeEach(async () => {
  await AsyncStorage.clear();
  resetFakeAudio();
  resetFakeNetwork();
  resetFakeDownloadFile();
  await seedSettings(FR_SETTINGS);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('coordonnées de contact', () => {
  it('ne retourne que les coordonnées renseignées et construit les URLs système', () => {
    const empty = { email: null, phone: null, address: null };
    expect(contactChannels(empty)).toEqual([]);

    const channels = contactChannels({
      email: 'contact@example.org',
      phone: '+226 25 00 00 00',
      address: null,
    });
    expect(channels).toEqual([
      { kind: 'email', value: 'contact@example.org' },
      { kind: 'phone', value: '+226 25 00 00 00' },
    ]);
    expect(contactActionUrl(channels[0]!)).toBe('mailto:contact@example.org');
    expect(contactActionUrl(channels[1]!)).toBe('tel:+22625000000');
  });
});

describe('menu Plus et écrans de contenu (15–20)', () => {
  it('ouvre chaque entrée du menu Plus et partage l’application', async () => {
    const router = await renderRouter('app', { initialUrl: '/plus' });
    await waitFor(() => expect(screen.getByTestId('screen-plus')).toBeTruthy());

    const routes: readonly [string, string, string][] = [
      ['plus-contact', '/plus/contact', 'contact-header-back'],
      ['plus-about', '/plus/a-propos', 'about-header-back'],
      ['plus-settings', '/plus/parametres', 'settings-header-back'],
      ['plus-language', '/plus/langue', 'language-header-back'],
      ['plus-privacy', '/plus/confidentialite', 'privacy-header-back'],
    ];

    for (const [entry, path, backTestId] of routes) {
      await fireEvent.press(screen.getByTestId(entry));
      await waitFor(() => expect(router.getPathname()).toBe(path));
      const back = await screen.findByTestId(backTestId);
      await fireEvent.press(back);
      await waitFor(() => expect(router.getPathname()).toBe('/plus'));
    }

    const shareSpy = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: Share.sharedAction, activityType: undefined });
    await fireEvent.press(screen.getByTestId('plus-share'));
    await waitFor(() =>
      expect(shareSpy).toHaveBeenCalledWith({
        message: expect.stringContaining('RADIO IQRA BF'),
      }),
    );

    shareSpy.mockRejectedValueOnce(new Error('indisponible'));
    await fireEvent.press(screen.getByTestId('plus-share'));
    await waitFor(() =>
      expect(screen.getByText('Le partage n’est pas disponible sur cet appareil.')).toBeTruthy(),
    );
  });

  it('affiche un état honnête sur Contact quand aucune coordonnée n’est fournie', async () => {
    await renderRouter('app', { initialUrl: '/plus/contact' });
    await waitFor(() => expect(screen.getByTestId('contact-empty')).toBeTruthy());
    expect(screen.getByText('Coordonnées non fournies')).toBeTruthy();
    expect(screen.queryByTestId('contact-email')).toBeNull();
    expect(screen.queryByTestId('contact-phone')).toBeNull();
  });

  it('affiche la présentation réelle de l’API sur À propos, attribuée à la station', async () => {
    await renderRouter('app', { initialUrl: '/plus/a-propos' });
    await waitFor(() => expect(screen.getByTestId('about-description')).toBeTruthy());
    expect(screen.getByText(/RADIO IQRA TV/)).toBeTruthy();
    expect(screen.getByText('Texte fourni par la station via son API publique.')).toBeTruthy();
    // Page publique officielle fournie ; le domaine mort n'est jamais utilisé.
    expect(screen.getByTestId('about-website')).toBeTruthy();
    expect(
      screen.getByText('https://a10.asurahosting.com/public/radio_iqra_bf'),
    ).toBeTruthy();
    expect(screen.queryByText(/radioiqraburkina\.com/)).toBeNull();
  });

  it('gère le stockage local depuis Paramètres avec confirmation réelle', async () => {
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['track-a']));
    const download = startDownload({
      url: 'https://a10.asurahosting.com/api/station/524/ondemand/download/track-a',
      trackId: 'track-a',
    });
    resolveFakeDownload(2048);
    const outcome = await download.promise;
    await AsyncStorage.setItem(
      DOWNLOADS_STORAGE_KEY,
      JSON.stringify({
        'track-a': {
          trackId: 'track-a',
          title: 'Émission de test',
          artist: '',
          fileUri: outcome.fileUri,
          size: outcome.size,
          downloadedAt: Date.now(),
        },
      }),
    );
    await AsyncStorage.setItem(
      ON_DEMAND_CACHE_KEY,
      JSON.stringify({ fetchedAt: Date.now(), payload: [] }),
    );

    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    await renderRouter('app', { initialUrl: '/plus/parametres' });
    await waitFor(() => expect(screen.getByText('Favoris : 1')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('settings-theme-dark'));
    await waitFor(() =>
      expect(screen.getByTestId('settings-theme-dark')).toHaveProp(
        'accessibilityState',
        expect.objectContaining({ checked: true }),
      ),
    );
    expect((await storedSettings()).themePreference).toBe('dark');

    await fireEvent.press(screen.getByTestId('settings-reset-appearance'));
    await act(async () => {
      confirmLastAlert(alertSpy);
    });
    await waitFor(() =>
      expect(screen.getByTestId('settings-theme-system')).toHaveProp(
        'accessibilityState',
        expect.objectContaining({ checked: true }),
      ),
    );
    expect((await storedSettings()).themePreference).toBe('system');

    await fireEvent.press(screen.getByTestId('settings-clear-favorites'));
    await act(async () => {
      confirmLastAlert(alertSpy);
    });
    await waitFor(() =>
      expect(screen.getByTestId('settings-notice')).toHaveTextContent('Favoris effacés.'),
    );
    expect(await AsyncStorage.getItem(FAVORITES_STORAGE_KEY)).toBe('[]');

    await fireEvent.press(screen.getByTestId('settings-delete-downloads'));
    await act(async () => {
      confirmLastAlert(alertSpy);
    });
    await waitFor(() =>
      expect(screen.getByTestId('settings-notice')).toHaveTextContent('Téléchargements supprimés.'),
    );
    expect(await AsyncStorage.getItem(DOWNLOADS_STORAGE_KEY)).toBe('{}');
    expect(downloadedFileExists(outcome.fileUri)).toBe(false);

    await fireEvent.press(screen.getByTestId('settings-clear-cache'));
    await act(async () => {
      confirmLastAlert(alertSpy);
    });
    await waitFor(() =>
      expect(screen.getByTestId('settings-notice')).toHaveTextContent('Cache du catalogue vidé.'),
    );
    expect(await AsyncStorage.getItem(ON_DEMAND_CACHE_KEY)).toBeNull();
  });

  it('change la langue, persiste le choix et applique le sens', async () => {
    await renderRouter('app', { initialUrl: '/plus/langue' });
    await waitFor(() =>
      expect(screen.getByTestId('language-fr')).toHaveProp(
        'accessibilityState',
        expect.objectContaining({ checked: true }),
      ),
    );

    await fireEvent.press(screen.getByTestId('language-ar'));
    await waitFor(() =>
      expect(screen.getByTestId('language-feedback')).toHaveTextContent('تم حفظ اللغة.'),
    );

    const settings = await storedSettings();
    expect(settings.language).toBe('ar');
    expect(settings.languageChosen).toBe(true);
    expect(applyLanguageDirection).toHaveBeenCalledWith('ar', expect.any(Boolean));
    expect(screen.getByTestId('language-ar')).toHaveProp(
      'accessibilityState',
      expect.objectContaining({ checked: true }),
    );
  });

  it('affiche l’état « document non fourni » sur Confidentialité sans lien factice', async () => {
    await renderRouter('app', { initialUrl: '/plus/confidentialite' });
    await waitFor(() => expect(screen.getByTestId('privacy-empty')).toBeTruthy());
    expect(screen.queryByTestId('privacy-open-policy')).toBeNull();
    expect(screen.getByText(/aucun compte/)).toBeTruthy();
  });

  const arRoutes: readonly [string, string, string][] = [
    ['/plus', 'screen-plus', 'المزيد'],
    ['/plus/contact', 'screen-contact', 'اتصل بنا'],
    ['/plus/a-propos', 'screen-about', 'عن الإذاعة'],
    ['/plus/parametres', 'screen-settings', 'الإعدادات'],
    ['/plus/langue', 'screen-language', 'اللغة'],
    ['/plus/confidentialite', 'screen-privacy', 'الخصوصية'],
  ];

  it.each(arRoutes)(
    'affiche %s en arabe avec un sens de lecture RTL',
    async (url, screenId, arabic) => {
      await seedSettings(AR_SETTINGS);
      await renderRouter('app', { initialUrl: url });
      await waitFor(() => expect(screen.getByTestId(screenId)).toBeTruthy());
      const matches = screen.getAllByText(arabic, { exact: true });
      expect(matches.length).toBeGreaterThan(0);
      expect(matches[0]).toHaveStyle({ writingDirection: 'rtl' });
    },
  );
});
