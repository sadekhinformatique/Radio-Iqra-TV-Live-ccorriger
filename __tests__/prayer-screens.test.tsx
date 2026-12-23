import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { PRAYER_STORAGE_KEY } from '@/storage/prayer';

import { resetFakeAudio } from './fakes/expo-audio';
import { resetFakeNetwork } from './fakes/expo-network';
import { FR_SETTINGS, seedSettings } from './test-utils';

const PRAYER_PREFERENCES = {
  city: { id: 'ouaga', name: 'Ouagadougou', latitude: 12.3714, longitude: -1.5197 },
  method: 'MuslimWorldLeague',
  madhab: 'shafi',
  alertsEnabled: false,
  alertPrayers: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'],
};

beforeEach(async () => {
  await AsyncStorage.clear();
  resetFakeAudio();
  resetFakeNetwork();
  await seedSettings(FR_SETTINGS);
  await AsyncStorage.setItem(PRAYER_STORAGE_KEY, JSON.stringify(PRAYER_PREFERENCES));
});

describe('écrans Prière et Qibla (10–14)', () => {
  it('ouvre les horaires, la ville, les alertes, la Qibla et la calibration', async () => {
    const router = await renderRouter('app', { initialUrl: '/priere' });
    await waitFor(() => expect(screen.getByTestId('prayer-times')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('prayer-change-city'));
    await waitFor(() => expect(router.getPathname()).toBe('/priere/ville'));
    expect(screen.getByTestId('screen-city')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Retour'));
    await waitFor(() => expect(router.getPathname()).toBe('/priere'));

    await fireEvent.press(screen.getByTestId('prayer-alerts-link'));
    await waitFor(() => expect(router.getPathname()).toBe('/priere/alertes'));
    expect(screen.getByTestId('screen-alerts')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Retour'));
    await waitFor(() => expect(router.getPathname()).toBe('/priere'));

    await fireEvent.press(screen.getByTestId('tab-qibla'));
    await waitFor(() => expect(router.getPathname()).toBe('/qibla'));
    expect(screen.getByTestId('screen-qibla')).toBeTruthy();
    expect(screen.getByTestId('qibla-bearing')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('qibla-calibrate'));
    await waitFor(() => expect(router.getPathname()).toBe('/qibla/calibration'));
    expect(screen.getByTestId('screen-calibration')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Retour'));
    await waitFor(() => expect(router.getPathname()).toBe('/qibla'));
  });
});
