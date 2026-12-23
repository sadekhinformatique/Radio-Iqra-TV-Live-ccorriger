import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { PrayerCity } from '@/storage/prayer';

import { planPrayerAlerts, type PlannedAlert } from './alerts';
import type { PrayerAlertName, PrayerSettings } from './prayerTimes';

/** Canal Android unique des alertes de prière. */
export const PRAYER_CHANNEL_ID = 'prayer-alerts';

/** Nombre de tentatives par notification avant de la compter en échec. */
export const SCHEDULE_ATTEMPTS = 2;

export interface AlertNotificationContent {
  title: string;
  body: string;
}

export interface SchedulePrayerAlertsInput {
  city: PrayerCity;
  settings: PrayerSettings;
  prayers: readonly PrayerAlertName[];
  now: Date;
  /** Construit le titre et le corps localisés d'une alerte. */
  buildContent: (alert: PlannedAlert) => AlertNotificationContent;
}

export interface SchedulePrayerAlertsResult {
  planned: number;
  scheduled: number;
  failed: number;
}

/** Vrai si l'app peut réellement afficher des notifications (permission accordée). */
export async function canScheduleAlerts(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const permission = await Notifications.getPermissionsAsync();
    return permission.granted;
  } catch {
    return false;
  }
}

/** Crée le canal Android des alertes (obligatoire avant toute notification sur Android). */
export async function ensurePrayerChannel(name: string, description: string): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(PRAYER_CHANNEL_ID, {
    name,
    description,
    importance: Notifications.AndroidImportance.HIGH, // eslint-disable-line import/namespace
  });
}

/**
 * Replanifie la fenêtre glissante des alertes : annule l'ancienne planification,
 * programme les 7 prochains jours et retente une fois chaque notification en échec.
 * Un échec définitif est comptabilisé : la prochaine ouverture de l'app replanifiera.
 */
export async function reschedulePrayerAlerts(
  input: SchedulePrayerAlertsInput,
): Promise<SchedulePrayerAlertsResult> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const planned = planPrayerAlerts(
    input.city,
    input.settings,
    input.prayers,
    input.now,
  );

  let scheduled = 0;
  let failed = 0;
  for (const alert of planned) {
    const content = input.buildContent(alert);
    let done = false;
    for (let attempt = 0; attempt < SCHEDULE_ATTEMPTS && !done; attempt += 1) {
      try {
        await Notifications.scheduleNotificationAsync({
          content: { ...content, sound: 'default' },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: alert.date,
            channelId: PRAYER_CHANNEL_ID,
          },
        });
        scheduled += 1;
        done = true;
      } catch {
        // Nouvelle tentative immédiate, puis échec comptabilisé.
      }
    }
    if (!done) failed += 1;
  }

  return { planned: planned.length, scheduled, failed };
}

/** Annule toutes les alertes planifiées (désactivation explicite). */
export async function cancelPrayerAlerts(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export type ExactAlarmStatus = 'granted' | 'denied' | 'unavailable' | 'not-applicable';

/**
 * État de l'autorisation « alarmes exactes » (Android 12+).
 * `not-applicable` sur les autres plateformes ; `unavailable` si l'API échoue.
 */
export async function getExactAlarmStatus(
  platform: string = Platform.OS,
): Promise<ExactAlarmStatus> {
  if (platform !== 'android') return 'not-applicable';
  try {
    const permission = await Notifications.getExactAlarmPermissionsAsync();
    return permission.granted ? 'granted' : 'denied';
  } catch {
    return 'unavailable';
  }
}

/** Ouvre l'écran système d'autorisation des alarmes exactes (Android 12+). */
export async function requestExactAlarms(
  platform: string = Platform.OS,
): Promise<ExactAlarmStatus> {
  if (platform !== 'android') return 'not-applicable';
  try {
    const permission = await Notifications.requestExactAlarmPermissionsAsync();
    return permission.granted ? 'granted' : 'denied';
  } catch {
    return 'unavailable';
  }
}
