import { getLocales } from 'expo-localization';

import { resolveDeviceLanguage, type Language } from './translate';

/** Langue de l'appareil (arabe → `ar`, sinon `fr`). Ne lève jamais. */
export function detectDeviceLanguage(): Language {
  try {
    const codes = getLocales().map((locale) => locale.languageCode ?? '');
    return resolveDeviceLanguage(codes);
  } catch {
    return 'fr';
  }
}
