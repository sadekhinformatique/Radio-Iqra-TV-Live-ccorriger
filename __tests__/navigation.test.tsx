import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, renderRouter, screen, waitFor, act } from 'expo-router/testing-library';
import { I18nManager } from 'react-native';

import { SETTINGS_STORAGE_KEY, type AppSettings } from '@/storage/settings';

import { fakePlayer, resetFakeAudio, setFakeStatus } from './fakes/expo-audio';
import { resetFakeNetwork } from './fakes/expo-network';
import { FR_SETTINGS, seedSettings } from './test-utils';
import { activeStation } from '../config/stations';

const ROUTER_OPTIONS = { initialUrl: '/' } as const;

describe('navigation Expo Router — démarrage, garde d’onboarding et onglets', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    resetFakeAudio();
    resetFakeNetwork();
    if (I18nManager.isRTL) {
      // Les tests supposent un appareil en LTR (français).
      I18nManager.forceRTL(false);
    }
  });

  it('premier lancement : la racine redirige vers Bienvenue', async () => {
    const router = await renderRouter('app', ROUTER_OPTIONS);

    await waitFor(() => expect(screen.getByTestId('screen-bienvenue')).toBeTruthy());
    expect(router.getPathname()).toBe('/bienvenue');
    expect(screen.getByText('Choisissez votre langue')).toBeTruthy();
    expect(screen.getByTestId('welcome-start')).toBeTruthy();
    expect(screen.getByTestId('welcome-skip')).toBeTruthy();
    expect(screen.getByTestId('welcome-lang-fr')).toHaveProp('accessibilityState', {
      checked: true,
      disabled: false,
    });
  });

  it('garde d’onboarding : arriver dans les onglets sans Bienvenue renvoie vers Bienvenue', async () => {
    const router = await renderRouter('app', { initialUrl: '/direct' });

    await waitFor(() => expect(screen.getByTestId('screen-bienvenue')).toBeTruthy());
    expect(router.getPathname()).toBe('/bienvenue');
  });

  it('onboarding terminé : la racine redirige vers l’onglet Direct avec la barre de 5 onglets', async () => {
    await seedSettings(FR_SETTINGS);
    const router = await renderRouter('app', ROUTER_OPTIONS);

    await waitFor(() => expect(screen.getByTestId('screen-direct')).toBeTruthy());
    expect(router.getPathname()).toBe('/direct');
    for (const key of ['direct', 'emissions', 'priere', 'qibla', 'plus']) {
      expect(screen.getByTestId(`tab-${key}`)).toBeTruthy();
    }
    expect(screen.getByTestId('tab-direct')).toHaveProp('accessibilityState', { selected: true });
    expect(screen.getByTestId('tab-emissions')).toHaveProp('accessibilityLabel', 'Émissions');
  });

  it('la barre d’onglets navigue réellement entre les 5 écrans', async () => {
    await seedSettings(FR_SETTINGS);
    const router = await renderRouter('app', { initialUrl: '/direct' });
    await waitFor(() => expect(screen.getByTestId('screen-direct')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('tab-emissions'));
    await waitFor(() => expect(router.getPathname()).toBe('/emissions'));
    expect(screen.getByTestId('screen-emissions')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('tab-priere'));
    await waitFor(() => expect(router.getPathname()).toBe('/priere'));
    expect(screen.getByTestId('screen-priere')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('tab-qibla'));
    await waitFor(() => expect(router.getPathname()).toBe('/qibla'));
    expect(screen.getByTestId('screen-qibla')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('tab-plus'));
    await waitFor(() => expect(router.getPathname()).toBe('/plus'));
    expect(screen.getByTestId('screen-plus')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('tab-direct'));
    await waitFor(() => expect(router.getPathname()).toBe('/direct'));
  });

  it('Bienvenue : aperçu de langue immédiat sans rechargement, puis Commencer persiste et ouvre Direct', async () => {
    const router = await renderRouter('app', { initialUrl: '/bienvenue' });
    await waitFor(() => expect(screen.getByTestId('screen-bienvenue')).toBeTruthy());

    // Aperçu arabe : le sens natif n'est pas modifié et l'écran reste affiché.
    await fireEvent.press(screen.getByTestId('welcome-lang-ar'));
    await waitFor(() =>
      expect(screen.getByTestId('welcome-lang-ar')).toHaveProp('accessibilityState', {
        checked: true,
        disabled: false,
      }),
    );
    expect(I18nManager.isRTL).toBe(false);
    expect(router.getPathname()).toBe('/bienvenue');

    // Retour au français puis Commencer.
    await fireEvent.press(screen.getByTestId('welcome-lang-fr'));
    await waitFor(() =>
      expect(screen.getByTestId('welcome-lang-fr')).toHaveProp('accessibilityState', {
        checked: true,
        disabled: false,
      }),
    );
    await fireEvent.press(screen.getByTestId('welcome-start'));
    await waitFor(() => expect(screen.getByTestId('screen-direct')).toBeTruthy());
    expect(router.getPathname()).toBe('/direct');

    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    const stored = JSON.parse(raw ?? '{}') as AppSettings;
    expect(stored.onboardingSeen).toBe(true);
    expect(stored.languageChosen).toBe(true);
    expect(stored.language).toBe('fr');
  });

  it('Bienvenue : Passer termine l’onboarding avec la langue courante', async () => {
    const router = await renderRouter('app', { initialUrl: '/bienvenue' });
    await waitFor(() => expect(screen.getByTestId('welcome-skip')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('welcome-skip'));
    await waitFor(() => expect(router.getPathname()).toBe('/direct'));
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    const stored = JSON.parse(raw ?? '{}') as AppSettings;
    expect(stored.onboardingSeen).toBe(true);
    expect(stored.languageChosen).toBe(true);
  });

  it('route inconnue : écran +not-found honnête avec retour à l’accueil', async () => {
    await seedSettings(FR_SETTINGS);
    await renderRouter('app', { initialUrl: '/route-inexistante' });
    await waitFor(() => expect(screen.getByTestId('screen-not-found')).toBeTruthy());
    expect(screen.getByTestId('not-found')).toBeTruthy();
  });

  it('l’accueil ne montre EN DIRECT qu’après lecture réelle du flux', async () => {
    await seedSettings(FR_SETTINGS);
    await renderRouter('app', { initialUrl: '/direct' });
    await waitFor(() => expect(screen.getByTestId('screen-direct')).toBeTruthy());

    expect(screen.queryByText('EN DIRECT')).toBeNull();
    expect(screen.getByTestId('home-status-pill')).toHaveTextContent('PRÊT');

    await fireEvent.press(screen.getByTestId('home-play-button'));
    expect(fakePlayer.replace).toHaveBeenCalledWith({ uri: activeStation.streams.hls });
    expect(screen.queryByText('EN DIRECT')).toBeNull();

    await act(async () => {
      setFakeStatus({ playing: true, isLoaded: true });
    });
    await waitFor(() => expect(screen.getAllByText('EN DIRECT').length).toBeGreaterThan(0));
  });

  it('aucun texte de prototype ni fausse barre d’état sur l’accueil', async () => {
    await seedSettings(FR_SETTINGS);
    await renderRouter('app', { initialUrl: '/direct' });
    await waitFor(() => expect(screen.getByTestId('screen-direct')).toBeTruthy());
    for (const forbidden of ['Prototype', 'Aperçu', 'Écran préparé', '9:41']) {
      expect(screen.queryByText(new RegExp(forbidden, 'i'))).toBeNull();
    }
  });

  it('le mini-lecteur ouvre le lecteur plein écran puis le referme', async () => {
    await seedSettings(FR_SETTINGS);
    const router = await renderRouter('app', { initialUrl: '/direct' });
    await waitFor(() => expect(screen.getByTestId('mini-player')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('mini-player-open'));
    await waitFor(() => expect(router.getPathname()).toBe('/player'));
    expect(screen.getByTestId('screen-player')).toBeTruthy();
    expect(screen.queryByText('EN DIRECT')).toBeNull();

    await fireEvent.press(screen.getByTestId('player-close'));
    await waitFor(() => expect(router.getPathname()).toBe('/direct'));
  });
});
