import { ar } from './locales/ar';
import { fr } from './locales/fr';
import type { DictionaryShape, Leaves } from './types';

export type Language = 'fr' | 'ar';
export type Dictionary = DictionaryShape<typeof fr>;
export type TranslationKey = Leaves<Dictionary>;
export type TranslationVars = Record<string, string | number>;

const dictionaries: Record<Language, Dictionary> = { fr, ar };

/** Lit une clé pointée dans un dictionnaire, ou `undefined` si absente. */
export function lookup(dictionary: Dictionary, key: string): string | undefined {
  let current: unknown = dictionary;
  for (const part of key.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : undefined;
}

/** Remplace `{nom}` par la valeur fournie ; laisse intact un paramètre manquant. */
export function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars[name];
    return value === undefined ? match : String(value);
  });
}

/** Traduit une clé dans la langue demandée. */
export function translate(language: Language, key: TranslationKey, vars?: TranslationVars): string {
  const dictionary = dictionaries[language];
  const value = lookup(dictionary, key);
  // Une clé absente ne doit jamais faire planter l'interface : on retombe sur le français puis la clé.
  const template = value ?? lookup(dictionaries.fr, key) ?? key;
  return interpolate(template, vars);
}

/** Langue de l'appareil : arabe si la première langue système est l'arabe, français sinon. */
export function resolveDeviceLanguage(localeCodes: readonly string[]): Language {
  const first = localeCodes[0] ?? '';
  return first.toLowerCase().startsWith('ar') ? 'ar' : 'fr';
}
