import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

import {
  PRAYER_MADHAB_NAMES,
  PRAYER_METHOD_NAMES,
} from '../../config/stations/types';
import { activeStation } from '../../config/stations';
import { PRAYER_ALERT_NAMES } from '@/prayer/prayerTimes';

export const PRAYER_STORAGE_KEY = 'iqra.prayer.v1';

export const PrayerCitySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export type PrayerCity = z.infer<typeof PrayerCitySchema>;

export const PrayerPreferencesSchema = z.object({
  city: PrayerCitySchema.nullable(),
  method: z.enum(PRAYER_METHOD_NAMES),
  madhab: z.enum(PRAYER_MADHAB_NAMES),
  alertsEnabled: z.boolean(),
  alertPrayers: z.array(z.enum(PRAYER_ALERT_NAMES)),
});

export type PrayerPreferences = z.infer<typeof PrayerPreferencesSchema>;

/** Méthode et madhab provisoires de la station (B-07), ville non choisie au départ. */
export function createDefaultPrayerPreferences(): PrayerPreferences {
  return {
    city: null,
    method: activeStation.prayer.defaultMethod,
    madhab: activeStation.prayer.defaultMadhab,
    alertsEnabled: false,
    alertPrayers: [...PRAYER_ALERT_NAMES],
  };
}

export function parsePrayerPreferences(raw: string | null): PrayerPreferences {
  const defaults = createDefaultPrayerPreferences();
  if (raw === null || raw.length === 0) return defaults;
  try {
    const result = PrayerPreferencesSchema.safeParse(JSON.parse(raw) as unknown);
    return result.success ? result.data : defaults;
  } catch {
    return defaults;
  }
}

export async function loadPrayerPreferences(): Promise<PrayerPreferences> {
  return parsePrayerPreferences(await AsyncStorage.getItem(PRAYER_STORAGE_KEY));
}

export async function savePrayerPreferences(preferences: PrayerPreferences): Promise<void> {
  await AsyncStorage.setItem(PRAYER_STORAGE_KEY, JSON.stringify(preferences));
}
