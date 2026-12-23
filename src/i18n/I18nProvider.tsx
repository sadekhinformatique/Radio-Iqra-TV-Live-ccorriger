import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type PropsWithChildren,
} from 'react';
import { I18nManager } from 'react-native';

import { useSettings } from '@/settings/SettingsProvider';

import { applyLanguageDirection } from './direction';
import {
  translate,
  type Language,
  type TranslationKey,
  type TranslationVars,
} from './translate';

export type SetLanguageResult = 'applied' | 'reloading' | 'reload-failed' | 'save-failed';

export interface SetLanguageOptions {
  /** Marque la langue comme choisie explicitement (défaut : vrai). */
  markChosen?: boolean;
  /** Applique le sens de lecture natif et recharge si nécessaire (défaut : vrai). */
  applyDirection?: boolean;
}

export interface I18nContextValue {
  language: Language;
  isRTL: boolean;
  t: (key: TranslationKey, vars?: TranslationVars) => string;
  setLanguage: (language: Language, options?: SetLanguageOptions) => Promise<SetLanguageResult>;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: PropsWithChildren) {
  const { settings, updateSettings } = useSettings();
  const language = settings.language;
  const isRTL = language === 'ar';

  const t = useCallback(
    (key: TranslationKey, vars?: TranslationVars): string => translate(language, key, vars),
    [language],
  );

  const setLanguage = useCallback(
    async (next: Language, options: SetLanguageOptions = {}): Promise<SetLanguageResult> => {
      const { markChosen = true, applyDirection = true } = options;
      const patch = markChosen
        ? { language: next, languageChosen: true }
        : { language: next };
      const saved = await updateSettings(patch);
      if (!saved) return 'save-failed';
      if (!applyDirection) return 'applied';

      const result = await applyLanguageDirection(next, I18nManager.isRTL);
      if (result === 'failed') return 'reload-failed';
      return result === 'reloading' ? 'reloading' : 'applied';
    },
    [updateSettings],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ language, isRTL, t, setLanguage }),
    [language, isRTL, t, setLanguage],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const value = useContext(I18nContext);
  if (value === null) {
    throw new Error('useI18n doit être utilisé dans <I18nProvider>.');
  }
  return value;
}
