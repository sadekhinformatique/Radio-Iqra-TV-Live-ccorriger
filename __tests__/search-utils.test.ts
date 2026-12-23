import { describe, expect, it } from '@jest/globals';

import { matchesSearch, normalizeSearchText } from '@/utils/search';
import { formatBytes, formatClock, formatDate, formatDateTime } from '@/utils/format';

describe('normalisation de recherche', () => {
  it('ignore la casse, les accents latins et les espaces superflus', () => {
    expect(normalizeSearchText('  Leçon de Tafsîr  ')).toBe('lecon de tafsir');
    expect(normalizeSearchText('ŒUVRE Æther Çà')).toBe('oeuvre aether ca');
    expect(normalizeSearchText('ÉMISSION   SPÉCIALE')).toBe('emission speciale');
  });

  it('ignore les diacritiques arabes et unifie les variantes de lettres', () => {
    expect(normalizeSearchText('الْقُرْآنُ الْكَرِيمُ')).toBe('القران الكريم');
    expect(normalizeSearchText('إقرأ')).toBe('اقرا');
    expect(normalizeSearchText('فتـــح')).toBe('فتح');
  });

  it('fait correspondre tous les mots de la requête, quel que soit l’ordre', () => {
    const fields = ['Leçon de tafsir', 'Cheikh Ahmed', 'Coran', 'Éducation'];
    expect(matchesSearch(fields, '')).toBe(true);
    expect(matchesSearch(fields, 'tafsir')).toBe(true);
    expect(matchesSearch(fields, 'Tafsîr AHMED')).toBe(true);
    expect(matchesSearch(fields, 'coran lecon')).toBe(true);
    expect(matchesSearch(fields, 'coran priere')).toBe(false);
    expect(matchesSearch([undefined, null, '  '], 'x')).toBe(false);
  });
});

describe('formatage local', () => {
  it('formate une date et une heure sans ICU', () => {
    expect(formatDateTime(new Date(2026, 0, 5, 7, 3))).toBe('05/01/2026 07:03');
    expect(formatDate(new Date(2026, 0, 5))).toBe('05/01/2026');
    expect(formatClock(new Date(2026, 0, 5, 23, 59))).toBe('23:59');
    expect(formatDate(Number.NaN)).toBe('--/--/----');
    expect(formatDateTime(Number.NaN)).toBe('--/--/---- --:--');
  });

  it('formate les tailles de stockage', () => {
    expect(formatBytes(0)).toBe('0 o');
    expect(formatBytes(512)).toBe('512 o');
    expect(formatBytes(2048)).toBe('2 Ko');
    expect(formatBytes(1_572_864)).toBe('1.5 Mo');
    expect(formatBytes(Number.NaN)).toBe('0 o');
  });
});
