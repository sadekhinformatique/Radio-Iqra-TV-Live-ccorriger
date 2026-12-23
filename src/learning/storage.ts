import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

/** Progression locale du système d'apprentissage (versionnée). */

export const LEARNING_STORAGE_KEY = 'iqra.learning.v1';

export const VerseStatusSchema = z.enum(['learning', 'memorized', 'review']);
export type VerseStatus = z.infer<typeof VerseStatusSchema>;

export const VerseProgressSchema = z.object({
  status: VerseStatusSchema,
  repetitions: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
});

export const LearningStateSchema = z.object({
  verses: z.record(z.string(), VerseProgressSchema),
  favorites: z.array(z.string()),
  lastPosition: z
    .object({
      surah: z.number().int().min(1).max(114),
      verse: z.number().int().min(1),
    })
    .nullable(),
  quiz: z.object({
    correct: z.number().int().nonnegative(),
    total: z.number().int().nonnegative(),
  }),
  streak: z.object({
    day: z.string(),
    count: z.number().int().nonnegative(),
  }),
  kidMode: z.boolean(),
});

export type VerseProgress = z.infer<typeof VerseProgressSchema>;
export type LearningState = z.infer<typeof LearningStateSchema>;

export function createDefaultLearningState(): LearningState {
  return {
    verses: {},
    favorites: [],
    lastPosition: null,
    quiz: { correct: 0, total: 0 },
    streak: { day: '', count: 0 },
    kidMode: false,
  };
}

/** Toute donnée absente ou invalide retombe intégralement sur les valeurs par défaut. */
export function parseLearningState(raw: string | null): LearningState {
  if (raw === null || raw.length === 0) return createDefaultLearningState();
  try {
    const result = LearningStateSchema.safeParse(JSON.parse(raw) as unknown);
    return result.success ? result.data : createDefaultLearningState();
  } catch {
    return createDefaultLearningState();
  }
}

export async function loadLearningState(): Promise<LearningState> {
  return parseLearningState(await AsyncStorage.getItem(LEARNING_STORAGE_KEY));
}

export async function saveLearningState(state: LearningState): Promise<void> {
  await AsyncStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(state));
}

/** Clé de jour locale AAAA-MM-JJ (sans dépendance ICU). */
export function dayKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Met à jour la série de jours d'activité (une seule fois par jour). */
export function nextStreak(
  current: LearningState['streak'],
  today: string,
): LearningState['streak'] {
  if (current.day === today) return current;
  const yesterday = new Date(`${today}T12:00:00`);
  yesterday.setDate(yesterday.getDate() - 1);
  const previous = dayKey(yesterday);
  return { day: today, count: current.day === previous ? current.count + 1 : 1 };
}
