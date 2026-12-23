import { describe, expect, it } from '@jest/globals';

import { progressBySurah, surahProgress } from '@/learning/progress';
import { buildQuiz } from '@/learning/quiz';
import { adjacentVerse, audioUrl, getSurah, verseKey } from '@/learning/quran';
import {
  createDefaultLearningState,
  dayKey,
  nextStreak,
  parseLearningState,
  type LearningState,
} from '@/learning/storage';

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

describe('logique du système d’apprentissage', () => {
  it('construit les clés de verset et les URLs audio', () => {
    expect(verseKey(1, 1)).toBe('001001');
    expect(verseKey(114, 6)).toBe('114006');
    expect(audioUrl('ar', '001001')).toBe(
      'https://radio-iqra-bf-site.fly.dev/audio/ar/001001/',
    );
    expect(audioUrl('full', '001')).toMatch(/\/audio\/full\/001\/$/);
  });

  it('navigue entre les versets et les sourates', () => {
    expect(adjacentVerse(1, 1, -1)).toBeNull();
    expect(adjacentVerse(1, 1, 1)).toEqual({ surah: 1, verse: 2 });
    expect(adjacentVerse(1, 7, 1)).toEqual({ surah: 2, verse: 1 });
    expect(adjacentVerse(2, 1, -1)).toEqual({ surah: 1, verse: 7 });
    expect(adjacentVerse(114, 6, 1)).toBeNull();
    expect(adjacentVerse(114, 1, -1)).toEqual({ surah: 113, verse: 5 });
  });

  it('calcule la progression par sourate', () => {
    const state: LearningState = {
      ...createDefaultLearningState(),
      verses: {
        '001001': { status: 'memorized', repetitions: 2, updatedAt: 1 },
        '001002': { status: 'learning', repetitions: 1, updatedAt: 2 },
        '001003': { status: 'review', repetitions: 0, updatedAt: 3 },
        '002001': { status: 'memorized', repetitions: 1, updatedAt: 4 },
      },
    };
    const counts = progressBySurah(state);
    expect(counts.get(1)).toEqual({ memorized: 1, touched: 3 });
    expect(counts.get(2)).toEqual({ memorized: 1, touched: 1 });
    const fatiha = getSurah(1);
    expect(fatiha).toBeDefined();
    expect(surahProgress(fatiha!, counts)).toEqual({
      memorized: 1,
      touched: 3,
      total: 7,
      percent: 14,
    });
  });

  it('génère un quiz à trois options avec la bonne réponse', () => {
    const verses = Array.from({ length: 6 }, (_, index) => ({
      surah: 1,
      verse: index + 1,
      arabic: `ar-${index}`,
      french: `fr-${index}`,
    }));
    const quiz = buildQuiz(verses, 4, seeded(42));
    expect(quiz).toHaveLength(4);
    for (const question of quiz) {
      expect(question.options).toHaveLength(3);
      expect(new Set(question.options).size).toBe(3);
      expect(question.options[question.correctIndex]).toBe(question.correct);
    }
    expect(buildQuiz(verses.slice(0, 2))).toEqual([]);
  });

  it('lit les réglages de progression avec repli sûr', () => {
    expect(parseLearningState(null)).toEqual(createDefaultLearningState());
    expect(parseLearningState('{invalide')).toEqual(createDefaultLearningState());
    expect(parseLearningState('{}')).toEqual(createDefaultLearningState());
    const state = { ...createDefaultLearningState(), favorites: ['001001'] };
    expect(parseLearningState(JSON.stringify(state))).toEqual(state);
  });

  it('entretient la série de jours d’activité', () => {
    const today = dayKey(new Date('2026-12-23T10:00:00'));
    expect(dayKey(new Date('2026-12-23T10:00:00'))).toBe('2026-12-23');
    expect(nextStreak({ day: '', count: 0 }, today)).toEqual({ day: today, count: 1 });
    expect(nextStreak({ day: today, count: 4 }, today)).toEqual({ day: today, count: 4 });
    expect(nextStreak({ day: '2026-12-22', count: 4 }, today)).toEqual({ day: today, count: 5 });
    expect(nextStreak({ day: '2026-12-10', count: 9 }, today)).toEqual({ day: today, count: 1 });
  });
});
