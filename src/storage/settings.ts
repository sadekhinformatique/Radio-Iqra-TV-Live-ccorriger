import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

import type { Language } from '@/i18n/translate';

/** Clé AsyncStorage versionnée des réglages applicatifs. */
export const SETTINGS_STORAGE_KEY = 'iqra.settings.v1';

export const ThemePreferenceSchema = z.enum(['system', 'light', 'dark']);
export type ThemePreference = z.infer<typeof ThemePreferenceSchema>;

export const AppSettingsSchema = z.object({
  language: z.enum(['fr', 'ar']),
  /** Vrai quand l'utilisateur a explicitement choisi sa langue (Bienvenue ou écran Langue). */
  languageChosen: z.boolean(),
  /** Vrai quand l'écran Bienvenue a été terminé ou passé. */
  onboardingSeen: z.boolean(),
  themePreference: ThemePreferenceSchema,
});

export type AppSettings = z.infer<typeof AppSettingsSchema>;

export const THEME_PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark'];

/** Réglages par défaut : langue de l'appareil, thème Système, onboarding à faire. */
export function createDefaultSettings(deviceLanguage: Language): AppSettings {
  return {
    language: deviceLanguage,
    languageChosen: false,
    onboardingSeen: false,
    themePreference: 'system',
  };
}

/**
 * Lit les réglages stockés. Toute donnée absente, corrompue ou d'un autre schéma
 * retombe intégralement sur les valeurs par défaut (aucune fusion partielle).
 */
export function parseStoredSettings(raw: string | null, deviceLanguage: Language): AppSettings {
  const defaults = createDefaultSettings(deviceLanguage);
  if (raw === null || raw.length === 0) return defaults;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return defaults;
  }
  const result = AppSettingsSchema.safeParse(parsed);
  return result.success ? result.data : defaults;
}

/** Charge les réglages depuis AsyncStorage. Peut rejeter si le stockage est indisponible. */
export async function loadSettings(deviceLanguage: Language): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
  return parseStoredSettings(raw, deviceLanguage);
}

/** Enregistre les réglages complets. Peut rejeter si le stockage est indisponible ou plein. */
export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}
