import AsyncStorage from '@react-native-async-storage/async-storage';
import { reloadAppAsync } from 'expo';
import { DevSettings, I18nManager } from 'react-native';

import type { Language } from './translate';

export type DirectionReloadResult = 'unchanged' | 'reloading' | 'failed';

const DIRECTION_GUARD_KEY = 'iqra.directionGuard.v1';

export function isRtlLanguage(language: Language): boolean {
  return language === 'ar';
}

/** Vrai si le sens natif courant (I18nManager) ne correspond pas à la langue demandée. */
export function needsDirectionReload(language: Language, nativeRtl: boolean): boolean {
  return nativeRtl !== isRtlLanguage(language);
}

/**
 * Applique le sens de lecture natif via I18nManager puis recharge le bundle JS.
 * Le rechargement est indispensable pour que les vues natives reconstruisent leur mise en page.
 */
export async function applyLanguageDirection(
  language: Language,
  nativeRtl: boolean = I18nManager.isRTL,
): Promise<DirectionReloadResult> {
  if (!needsDirectionReload(language, nativeRtl)) return 'unchanged';

  I18nManager.allowRTL(true);
  I18nManager.forceRTL(isRtlLanguage(language));

  try {
    await reloadAppAsync('language-direction');
    return 'reloading';
  } catch {
    try {
      DevSettings.reload();
      return 'reloading';
    } catch {
      return 'failed';
    }
  }
}

/**
 * Au démarrage : si la langue enregistrée ne correspond pas au sens natif, tente UNE fois
 * d'appliquer le sens et de recharger. Un garde-fou empêche toute boucle de redémarrage
 * si le rechargement n'a pas l'effet escompté.
 */
export async function applyDirectionOnBoot(language: Language): Promise<DirectionReloadResult> {
  const nativeRtl = I18nManager.isRTL;
  if (!needsDirectionReload(language, nativeRtl)) {
    try {
      await AsyncStorage.removeItem(DIRECTION_GUARD_KEY);
    } catch {
      // Stockage indisponible : sans conséquence pour le sens de lecture.
    }
    return 'unchanged';
  }

  let previousAttempt: string | null = null;
  try {
    previousAttempt = await AsyncStorage.getItem(DIRECTION_GUARD_KEY);
  } catch {
    previousAttempt = null;
  }
  if (previousAttempt === language) return 'unchanged';

  try {
    await AsyncStorage.setItem(DIRECTION_GUARD_KEY, language);
  } catch {
    // On tente quand même une seule fois : le garde-fou en mémoire est posé ci-dessous.
  }
  return applyLanguageDirection(language, nativeRtl);
}
