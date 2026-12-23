import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import {
  createDefaultSettings,
  loadSettings,
  parseStoredSettings,
  saveSettings,
  SETTINGS_STORAGE_KEY,
  type AppSettings,
} from '@/storage/settings';

describe('réglages persistés (AsyncStorage versionné)', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('retourne les valeurs par défaut sans donnée stockée', () => {
    expect(createDefaultSettings('fr')).toEqual({
      language: 'fr',
      languageChosen: false,
      onboardingSeen: false,
      themePreference: 'system',
    });
    expect(createDefaultSettings('ar').language).toBe('ar');
    expect(parseStoredSettings(null, 'fr')).toEqual(createDefaultSettings('fr'));
  });

  it('rejette un JSON corrompu ou un schéma invalide sans fusion partielle', () => {
    expect(parseStoredSettings('{pas du json', 'fr')).toEqual(createDefaultSettings('fr'));
    expect(parseStoredSettings('{"language":"ar"}', 'fr')).toEqual(createDefaultSettings('fr'));
    expect(
      parseStoredSettings(JSON.stringify({ ...createDefaultSettings('fr'), themePreference: 'neon' }), 'fr'),
    ).toEqual(createDefaultSettings('fr'));
    expect(parseStoredSettings('[]', 'fr')).toEqual(createDefaultSettings('fr'));
  });

  it('relit des réglages valides', () => {
    const stored: AppSettings = {
      language: 'ar',
      languageChosen: true,
      onboardingSeen: true,
      themePreference: 'dark',
    };
    expect(parseStoredSettings(JSON.stringify(stored), 'fr')).toEqual(stored);
  });

  it('enregistre puis recharge les réglages', async () => {
    const settings: AppSettings = {
      language: 'ar',
      languageChosen: true,
      onboardingSeen: true,
      themePreference: 'light',
    };
    await saveSettings(settings);
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(await loadSettings('fr')).toEqual(settings);
  });

  it('propage l’échec du stockage à l’appelant', async () => {
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('quota dépassé'));
    await expect(saveSettings(createDefaultSettings('fr'))).rejects.toThrow('quota dépassé');
  });
});
