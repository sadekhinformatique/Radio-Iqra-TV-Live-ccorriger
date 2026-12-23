/** Accès aux données coraniques embarquées et aux audios du système d'apprentissage. */

export interface QuranVerse {
  number: number;
  ar: string;
  fr: string;
}

export interface QuranSurah {
  number: number;
  nameAr: string;
  nameFr: string;
  subtitleFr: string;
  verseCount: number;
  bismillahAr: string;
  bismillahFr: string;
  verses: QuranVerse[];
}

interface QuranData {
  generatedAt: string;
  totalVerses: number;
  surahs: QuranSurah[];
}

/** Base du proxy audio du site (la clé API AzuraCast reste côté serveur). */
export const LEARNING_AUDIO_BASE = 'https://radio-iqra-bf-site.fly.dev/audio';

// require évite l'inférence TypeScript sur un JSON de 2,4 Mo.
const raw: unknown = require('../../assets/learning/quran.json');

const data = raw as QuranData;

if (!Array.isArray(data.surahs) || data.surahs.length !== 114) {
  throw new Error('Données coraniques invalides : 114 sourates attendues.');
}

function titleCase(value: string): string {
  return value
    .toLocaleLowerCase('fr-FR')
    .replace(/(^|[\s\-–/])(\p{L})/gu, (_match, separator: string, letter: string) => {
      return `${separator}${letter.toLocaleUpperCase('fr-FR')}`;
    });
}

export const SURAHS: QuranSurah[] = data.surahs.map((surah) => ({
  ...surah,
  nameFr: titleCase(surah.nameFr),
  subtitleFr: titleCase(surah.subtitleFr),
}));
export const TOTAL_VERSES: number = data.totalVerses;

export function getSurah(number: number): QuranSurah | undefined {
  return SURAHS.find((surah) => surah.number === number);
}

export function verseKey(surah: number, verse: number): string {
  return `${String(surah).padStart(3, '0')}${String(verse).padStart(3, '0')}`;
}

export function parseVerseKey(key: string): { surah: number; verse: number } | null {
  if (!/^\d{6}$/.test(key)) return null;
  return { surah: Number(key.slice(0, 3)), verse: Number(key.slice(3)) };
}

export function audioUrl(set: 'ar' | 'fr' | 'full', key: string): string {
  return `${LEARNING_AUDIO_BASE}/${set}/${key}/`;
}

/** Verset précédent ou suivant dans tout le Coran, ou null aux extrémités. */
export function adjacentVerse(
  surahNumber: number,
  verseNumber: number,
  delta: 1 | -1,
): { surah: number; verse: number } | null {
  const index = SURAHS.findIndex((surah) => surah.number === surahNumber);
  const surah = SURAHS[index];
  if (!surah) return null;

  if (delta === 1) {
    if (verseNumber < surah.verseCount) return { surah: surahNumber, verse: verseNumber + 1 };
    const next = SURAHS[index + 1];
    return next ? { surah: next.number, verse: 1 } : null;
  }

  if (verseNumber > 1) return { surah: surahNumber, verse: verseNumber - 1 };
  const previous = SURAHS[index - 1];
  return previous ? { surah: previous.number, verse: previous.verseCount } : null;
}
