import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, waitFor } from '@testing-library/react-native';
import { AppState, View } from 'react-native';

import {
  canScheduleAlerts,
  cancelPrayerAlerts,
  getExactAlarmStatus,
  requestExactAlarms,
  reschedulePrayerAlerts,
} from '@/prayer/alertScheduler';
import { PRAYER_STORAGE_KEY } from '@/storage/prayer';

import { resetFakeAudio } from './fakes/expo-audio';
import {
  cancelAllScheduledNotificationsAsync,
  getExactAlarmPermissionsAsync,
  getPermissionsAsync,
  requestExactAlarmPermissionsAsync,
  scheduleNotificationAsync,
} from './fakes/expo-notifications';
import { resetFakeNetwork } from './fakes/expo-network';
import { FR_SETTINGS, renderWithProviders, seedSettings } from './test-utils';

const CITY = { id: 'ouaga', name: 'Ouagadougou', latitude: 12.3714, longitude: -1.5197 };
const SETTINGS = { method: 'MuslimWorldLeague', madhab: 'shafi' } as const;
const NOW = new Date('2026-12-22T00:00:00Z');

beforeEach(async () => {
  await AsyncStorage.clear();
  resetFakeAudio();
  resetFakeNetwork();
  scheduleNotificationAsync.mockReset();
  scheduleNotificationAsync.mockResolvedValue('notification-id');
  cancelAllScheduledNotificationsAsync.mockReset();
  cancelAllScheduledNotificationsAsync.mockResolvedValue(undefined);
  getExactAlarmPermissionsAsync.mockReset();
  getExactAlarmPermissionsAsync.mockResolvedValue({
    granted: true,
    status: 'granted',
    canAskAgain: true,
  });
  requestExactAlarmPermissionsAsync.mockReset();
  requestExactAlarmPermissionsAsync.mockResolvedValue({
    granted: true,
    status: 'granted',
    canAskAgain: true,
  });
  getPermissionsAsync.mockReset();
  getPermissionsAsync.mockResolvedValue({ granted: true, status: 'granted' });
  await seedSettings(FR_SETTINGS);
});

describe('planification des alertes de prière', () => {
  it('annule puis planifie la fenêtre de 7 jours avec plafond et tri', async () => {
    const result = await reschedulePrayerAlerts({
      city: CITY,
      settings: SETTINGS,
      prayers: ['fajr', 'dhuhr'],
      now: NOW,
      buildContent: () => ({ title: 'titre', body: 'corps' }),
    });

    expect(cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
    expect(result.planned).toBeGreaterThan(0);
    expect(result.planned).toBeLessThanOrEqual(60);
    expect(result.scheduled).toBe(result.planned);
    expect(result.failed).toBe(0);
    expect(scheduleNotificationAsync).toHaveBeenCalledTimes(result.planned);

    const first = scheduleNotificationAsync.mock.calls[0]?.[0];
    expect(first?.content).toEqual({ title: 'titre', body: 'corps', sound: 'default' });
    const dates = scheduleNotificationAsync.mock.calls.map(([request]) => {
      const date = request?.trigger.date;
      if (!date) throw new Error('Date de notification manquante.');
      return date.getTime();
    });
    expect([...dates].sort((a, b) => a - b)).toEqual(dates);
  });

  it('retente une fois une notification en échec avant de la compter en échec', async () => {
    scheduleNotificationAsync.mockRejectedValueOnce(new Error('échec réseau'));
    const retried = await reschedulePrayerAlerts({
      city: CITY,
      settings: SETTINGS,
      prayers: ['fajr'],
      now: NOW,
      buildContent: () => ({ title: 't', body: 'b' }),
    });
    expect(retried.failed).toBe(0);
    expect(retried.scheduled).toBe(retried.planned);

    scheduleNotificationAsync.mockClear();
    scheduleNotificationAsync.mockRejectedValue(new Error('échec permanent'));
    const failed = await reschedulePrayerAlerts({
      city: CITY,
      settings: SETTINGS,
      prayers: ['fajr'],
      now: NOW,
      buildContent: () => ({ title: 't', body: 'b' }),
    });
    expect(failed.scheduled).toBe(0);
    expect(failed.failed).toBe(failed.planned);
    expect(scheduleNotificationAsync).toHaveBeenCalledTimes(failed.planned * 2);
  });

  it('lit et demande les alarmes exactes uniquement sur Android', async () => {
    expect(await getExactAlarmStatus('ios')).toBe('not-applicable');
    expect(await getExactAlarmStatus('android')).toBe('granted');

    getExactAlarmPermissionsAsync.mockResolvedValueOnce({
      granted: false,
      status: 'denied',
      canAskAgain: false,
    });
    expect(await getExactAlarmStatus('android')).toBe('denied');

    getExactAlarmPermissionsAsync.mockRejectedValueOnce(new Error('API absente'));
    expect(await getExactAlarmStatus('android')).toBe('unavailable');

    expect(await requestExactAlarms('ios')).toBe('not-applicable');
    expect(await requestExactAlarms('android')).toBe('granted');

    requestExactAlarmPermissionsAsync.mockRejectedValueOnce(new Error('non déclaré'));
    expect(await requestExactAlarms('android')).toBe('unavailable');
  });

  it('annule les alertes planifiées à la demande', async () => {
    await cancelPrayerAlerts();
    expect(cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
  });

  it('ne planifie rien sans permission de notification', async () => {
    getPermissionsAsync.mockResolvedValueOnce({ granted: false, status: 'denied' });
    expect(await canScheduleAlerts()).toBe(false);
    expect(await canScheduleAlerts()).toBe(true);
  });

  it('replanifie automatiquement à l’ouverture puis au retour au premier plan', async () => {
    await AsyncStorage.setItem(
      PRAYER_STORAGE_KEY,
      JSON.stringify({
        city: CITY,
        method: 'MuslimWorldLeague',
        madhab: 'shafi',
        alertsEnabled: true,
        alertPrayers: ['fajr'],
      }),
    );
    const appStateSpy = jest.spyOn(AppState, 'addEventListener');
    await renderWithProviders(<View />);

    await waitFor(() => expect(scheduleNotificationAsync).toHaveBeenCalled());
    expect(cancelAllScheduledNotificationsAsync).toHaveBeenCalled();

    const initialCalls = scheduleNotificationAsync.mock.calls.length;
    const listeners = appStateSpy.mock.calls
      .filter(([type]) => type === 'change')
      .map(([, listener]) => listener);
    expect(listeners.length).toBeGreaterThan(0);
    await act(async () => {
      for (const listener of listeners) listener('active');
    });
    await waitFor(() =>
      expect(scheduleNotificationAsync.mock.calls.length).toBeGreaterThan(initialCalls),
    );
  });
});
