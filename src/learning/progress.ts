import type { QuranSurah } from './quran';
import type { LearningState } from './storage';

export interface SurahProgress {
  /** Versets marqués comme appris. */
  memorized: number;
  /** Versets déjà travaillés (appris, en cours ou à revoir). */
  touched: number;
  total: number;
  percent: number;
}

/** Compte la progression par sourate en une seule passe sur l'état. */
export function progressBySurah(
  state: LearningState,
): Map<number, { memorized: number; touched: number }> {
  const counts = new Map<number, { memorized: number; touched: number }>();
  for (const [key, value] of Object.entries(state.verses)) {
    const surahNumber = Number(key.slice(0, 3));
    if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) continue;
    const entry = counts.get(surahNumber) ?? { memorized: 0, touched: 0 };
    entry.touched += 1;
    if (value.status === 'memorized') entry.memorized += 1;
    counts.set(surahNumber, entry);
  }
  return counts;
}

export function surahProgress(
  surah: QuranSurah,
  counts: Map<number, { memorized: number; touched: number }>,
): SurahProgress {
  const entry = counts.get(surah.number);
  const memorized = entry?.memorized ?? 0;
  return {
    memorized,
    touched: entry?.touched ?? 0,
    total: surah.verseCount,
    percent: surah.verseCount === 0 ? 0 : Math.round((memorized / surah.verseCount) * 100),
  };
}
