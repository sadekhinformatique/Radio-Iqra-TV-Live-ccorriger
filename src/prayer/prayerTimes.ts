import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  type CalculationParameters,
} from 'adhan';

import type { PrayerMadhabName, PrayerMethodName } from '../../config/stations/types';

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

/** Ordre d'affichage du jour. */
export const PRAYER_NAMES: readonly PrayerName[] = [
  'fajr',
  'sunrise',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
];

/** Prières notifiables (le lever du soleil n'est pas une prière). */
export const PRAYER_ALERT_NAMES = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerAlertName = (typeof PRAYER_ALERT_NAMES)[number];

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface PrayerSettings {
  method: PrayerMethodName;
  madhab: PrayerMadhabName;
}

export type PrayerDateMap = Record<PrayerName, Date>;

export class PrayerCalculationError extends Error {
  readonly prayer: PrayerName | 'all';

  constructor(prayer: PrayerName | 'all') {
    super(`Calcul des horaires impossible (${prayer}).`);
    this.name = 'PrayerCalculationError';
    this.prayer = prayer;
  }
}

const METHOD_FACTORIES: Record<PrayerMethodName, () => CalculationParameters> = {
  MuslimWorldLeague: CalculationMethod.MuslimWorldLeague,
  Egyptian: CalculationMethod.Egyptian,
  Karachi: CalculationMethod.Karachi,
  UmmAlQura: CalculationMethod.UmmAlQura,
  Dubai: CalculationMethod.Dubai,
  MoonsightingCommittee: CalculationMethod.MoonsightingCommittee,
  NorthAmerica: CalculationMethod.NorthAmerica,
  Kuwait: CalculationMethod.Kuwait,
  Qatar: CalculationMethod.Qatar,
  Singapore: CalculationMethod.Singapore,
  Turkey: CalculationMethod.Turkey,
  Tehran: CalculationMethod.Tehran,
  Other: CalculationMethod.Other,
};

export function buildCalculationParameters(settings: PrayerSettings): CalculationParameters {
  const parameters = METHOD_FACTORIES[settings.method]();
  parameters.madhab = settings.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  return parameters;
}

/** Horaires du jour pour un point et des paramètres explicites (calcul local, sans réseau). */
export function computePrayerTimes(
  point: GeoPoint,
  date: Date,
  settings: PrayerSettings,
): PrayerDateMap {
  if (!Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) {
    throw new PrayerCalculationError('all');
  }
  const times = new PrayerTimes(
    new Coordinates(point.latitude, point.longitude),
    date,
    buildCalculationParameters(settings),
  );
  const map: PrayerDateMap = {
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
  };
  for (const name of PRAYER_NAMES) {
    if (Number.isNaN(map[name].getTime())) throw new PrayerCalculationError(name);
  }
  return map;
}

/** Prochaine prière après `now` parmi celles du jour, ou `null` après l'Isha. */
export function nextPrayer(
  times: PrayerDateMap,
  now: Date,
): { name: PrayerName; at: Date } | null {
  for (const name of PRAYER_NAMES) {
    const at = times[name];
    if (at.getTime() > now.getTime()) return { name, at };
  }
  return null;
}

/** Clé locale AAAA-MM-JJ (sans dépendance ICU). */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** « dans {time} » : minutes seulement sous l'heure, sinon heures + minutes. */
export function remainingParts(target: Date, now: Date): { hours: number; minutes: number } {
  const totalMinutes = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 60_000));
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
}
