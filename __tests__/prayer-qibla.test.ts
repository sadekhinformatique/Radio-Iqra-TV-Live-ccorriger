import { describe, expect, it } from '@jest/globals';

import { MAX_PLANNED_ALERTS, planPrayerAlerts } from '@/prayer/alerts';
import {
  computePrayerTimes,
  nextPrayer,
  PRAYER_NAMES,
  remainingParts,
  toDateKey,
} from '@/prayer/prayerTimes';
import {
  angleDelta,
  bearingTo,
  classifyAccuracy,
  isAligned,
  normalizeDegrees,
} from '@/qibla/geometry';
import { classifyCalibration } from '@/qibla/useCompassHeading';
import { parsePrayerPreferences } from '@/storage/prayer';

const OUAGA = { latitude: 12.3657, longitude: -1.5339 };
const KAABA = { latitude: 21.4225, longitude: 39.8262 };
const SETTINGS = { method: 'MuslimWorldLeague', madhab: 'shafi' } as const;
const DAY = new Date(2026, 5, 15, 0, 0, 0);

describe('calcul des horaires de prière (adhan, local)', () => {
  it('produit six horaires valides et ordonnés', () => {
    const times = computePrayerTimes(OUAGA, DAY, SETTINGS);
    for (const name of PRAYER_NAMES) {
      expect(Number.isNaN(times[name].getTime())).toBe(false);
    }
    const ordered = PRAYER_NAMES.map((name) => times[name].getTime());
    expect(ordered).toEqual([...ordered].sort((a, b) => a - b));
  });

  it('détermine la prochaine prière du jour', () => {
    const times = computePrayerTimes(OUAGA, DAY, SETTINGS);
    const beforeDawn = new Date(2026, 5, 15, 0, 0, 0);
    expect(nextPrayer(times, beforeDawn)?.name).toBe('fajr');
    const afterIsha = new Date(2026, 5, 15, 23, 59, 0);
    expect(nextPrayer(times, afterIsha)).toBeNull();
  });

  it('l’école hanafi décale l’Asr sans toucher les autres prières', () => {
    const shafi = computePrayerTimes(OUAGA, DAY, SETTINGS);
    const hanafi = computePrayerTimes(OUAGA, DAY, { ...SETTINGS, madhab: 'hanafi' });
    expect(hanafi.asr.getTime()).toBeGreaterThanOrEqual(shafi.asr.getTime());
    expect(hanafi.fajr.getTime()).toBe(shafi.fajr.getTime());
    expect(hanafi.isha.getTime()).toBe(shafi.isha.getTime());
  });

  it('formate la clé du jour et le temps restant', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(remainingParts(new Date(2026, 0, 1, 10, 30), new Date(2026, 0, 1, 10, 0))).toEqual({
      hours: 0,
      minutes: 30,
    });
    expect(remainingParts(new Date(2026, 0, 1, 11, 45), new Date(2026, 0, 1, 10, 30))).toEqual({
      hours: 1,
      minutes: 15,
    });
  });
});

describe('géométrie de la Qibla', () => {
  it('normalise les caps dans [0, 360)', () => {
    expect(normalizeDegrees(-10)).toBe(350);
    expect(normalizeDegrees(370)).toBe(10);
    expect(normalizeDegrees(0)).toBe(0);
  });

  it('calcule les caps cardinaux de référence', () => {
    expect(bearingTo({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 90 })).toBeCloseTo(90, 5);
    expect(bearingTo({ latitude: 0, longitude: 0 }, { latitude: 45, longitude: 0 })).toBeCloseTo(0, 5);
    expect(bearingTo({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: -90 })).toBeCloseTo(270, 5);
  });

  it('donne une Qibla plausible depuis Ouagadougou (nord-est)', () => {
    const bearing = bearingTo(OUAGA, KAABA);
    expect(bearing).toBeGreaterThan(55);
    expect(bearing).toBeLessThan(85);
  });

  it('mesure l’écart le plus court et l’alignement', () => {
    expect(angleDelta(350, 10)).toBeCloseTo(20, 5);
    expect(angleDelta(10, 350)).toBeCloseTo(-20, 5);
    expect(isAligned(70, 67, 5)).toBe(true);
    expect(isAligned(0, 90, 5)).toBe(false);
  });

  it('qualifie la précision sans inventer de valeur', () => {
    expect(classifyCalibration(3)).toBe('excellent');
    expect(classifyCalibration(2)).toBe('good');
    expect(classifyCalibration(1)).toBe('fair');
    expect(classifyCalibration(0)).toBe('poor');
    expect(classifyCalibration(null)).toBe('unavailable');
    expect(classifyAccuracy(8)).toBe('excellent');
    expect(classifyAccuracy(undefined)).toBe('unavailable');
  });
});

describe('planification des alertes de prière', () => {
  it('ne planifie que des horaires futurs, triés', () => {
    const now = new Date(2026, 5, 15, 10, 0, 0);
    const planned = planPrayerAlerts(OUAGA, SETTINGS, ['fajr', 'dhuhr'], now, 7);
    expect(planned.length).toBeGreaterThan(0);
    for (const alert of planned) {
      expect(alert.date.getTime()).toBeGreaterThan(now.getTime());
    }
    const timestamps = planned.map((alert) => alert.date.getTime());
    expect(timestamps).toEqual([...timestamps].sort((a, b) => a - b));
  });

  it('reste sous la limite iOS de 64 notifications', () => {
    const planned = planPrayerAlerts(
      OUAGA,
      SETTINGS,
      ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'],
      new Date(2026, 5, 15, 0, 0, 0),
      30,
    );
    expect(planned).toHaveLength(MAX_PLANNED_ALERTS);
  });

  it('ne planifie rien sans prière sélectionnée', () => {
    expect(planPrayerAlerts(OUAGA, SETTINGS, [], new Date(), 7)).toEqual([]);
  });
});

describe('préférences de prière persistées', () => {
  it('retombe intégralement sur les défauts si la donnée est absente ou invalide', () => {
    const defaults = parsePrayerPreferences(null);
    expect(defaults.city).toBeNull();
    expect(defaults.alertsEnabled).toBe(false);
    expect(defaults.alertPrayers).toEqual(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
    expect(parsePrayerPreferences('{corrompu')).toEqual(defaults);
    expect(parsePrayerPreferences('{"city":"Ouaga"}')).toEqual(defaults);
    expect(
      parsePrayerPreferences(JSON.stringify({ ...defaults, method: 'MethodeInventee' })),
    ).toEqual(defaults);
  });

  it('relit une préférence complète valide', () => {
    const stored = {
      ...parsePrayerPreferences(null),
      city: { id: '2357048', name: 'Ouagadougou', latitude: 12.3657, longitude: -1.5339 },
      method: 'UmmAlQura',
      madhab: 'hanafi',
      alertsEnabled: true,
      alertPrayers: ['fajr', 'isha'],
    };
    expect(parsePrayerPreferences(JSON.stringify(stored))).toEqual(stored);
  });
});
