import { describe, expect, it } from '@jest/globals';

import { ar } from '@/i18n/locales/ar';
import { fr } from '@/i18n/locales/fr';
import { interpolate, lookup, resolveDeviceLanguage, translate } from '@/i18n/translate';

function collectLeaves(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') return [prefix];
  if (value === null || typeof value !== 'object') return [];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    collectLeaves(child, prefix.length === 0 ? key : `${prefix}.${key}`),
  );
}

describe('i18n FR / AR', () => {
  it('les dictionnaires français et arabe ont exactement les mêmes clés', () => {
    const frLeaves = collectLeaves(fr).sort();
    const arLeaves = collectLeaves(ar).sort();
    expect(frLeaves.length).toBeGreaterThan(250);
    expect(arLeaves).toEqual(frLeaves);
  });

  it('aucune traduction n’est vide', () => {
    for (const key of collectLeaves(ar)) {
      expect(lookup(ar, key)?.trim().length ?? 0).toBeGreaterThan(0);
    }
  });

  it('traduit et interpole les variables', () => {
    expect(translate('fr', 'tabs.direct')).toBe('Direct');
    expect(translate('ar', 'tabs.direct')).toBe('مباشر');
    expect(translate('fr', 'common.timeHours', { n: 3 })).toBe('3 h');
    expect(translate('ar', 'common.versionValue', { version: '0.1.0' })).toBe('الإصدار 0.1.0');
  });

  it('laisse intact un paramètre manquant et gère les clés absentes', () => {
    expect(interpolate('{a} et {b}', { a: 'x' })).toBe('x et {b}');
    expect(interpolate('{a}', { a: 0 })).toBe('0');
    expect(lookup(fr, 'inconnu.cle')).toBeUndefined();
    expect(lookup(fr, 'app.name')).toBe('RADIO IQRA BF');
  });

  it('détecte la langue de l’appareil (arabe sinon français)', () => {
    expect(resolveDeviceLanguage(['ar-SA'])).toBe('ar');
    expect(resolveDeviceLanguage(['ar'])).toBe('ar');
    expect(resolveDeviceLanguage(['fr-FR'])).toBe('fr');
    expect(resolveDeviceLanguage(['en-US', 'ar'])).toBe('fr');
    expect(resolveDeviceLanguage([])).toBe('fr');
  });
});
