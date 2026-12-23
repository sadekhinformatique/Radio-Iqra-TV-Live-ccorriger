import {
  computePrayerTimes,
  type GeoPoint,
  type PrayerAlertName,
  type PrayerDateMap,
  type PrayerSettings,
} from './prayerTimes';

export interface PlannedAlert {
  prayer: PrayerAlertName;
  date: Date;
}

/** Marge sous la limite iOS de 64 notifications planifiées. */
export const MAX_PLANNED_ALERTS = 60;

/**
 * Planifie les alertes des `days` prochains jours pour les prières choisies,
 * en ignorant les horaires déjà passés. Tri chronologique, plafond sûr.
 */
export function planPrayerAlerts(
  city: GeoPoint,
  settings: PrayerSettings,
  prayers: readonly PrayerAlertName[],
  now: Date,
  days = 7,
): PlannedAlert[] {
  if (prayers.length === 0) return [];
  const planned: PlannedAlert[] = [];
  for (let offset = 0; offset < days; offset += 1) {
    const day = new Date(now);
    day.setDate(day.getDate() + offset);
    let times: PrayerDateMap;
    try {
      times = computePrayerTimes(city, day, settings);
    } catch {
      continue;
    }
    for (const prayer of prayers) {
      const date = times[prayer];
      if (date.getTime() > now.getTime()) planned.push({ prayer, date });
    }
  }
  return planned
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, MAX_PLANNED_ALERTS);
}
