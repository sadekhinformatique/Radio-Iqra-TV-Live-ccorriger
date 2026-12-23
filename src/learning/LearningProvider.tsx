import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { verseKey } from './quran';
import {
  createDefaultLearningState,
  dayKey,
  loadLearningState,
  nextStreak,
  saveLearningState,
  type LearningState,
  type VerseStatus,
} from './storage';

export interface LearningStats {
  memorized: number;
  learning: number;
  review: number;
  favorites: number;
}

export interface LearningContextValue {
  state: LearningState;
  hydrated: boolean;
  storageError: boolean;
  stats: LearningStats;
  setVerseStatus: (surah: number, verse: number, status: VerseStatus) => Promise<boolean>;
  toggleFavorite: (surah: number, verse: number) => Promise<boolean>;
  setLastPosition: (surah: number, verse: number) => Promise<boolean>;
  recordQuizAnswer: (correct: boolean) => Promise<boolean>;
  setKidMode: (value: boolean) => Promise<boolean>;
}

const LearningContext = createContext<LearningContextValue | null>(null);

/** Progression d'apprentissage du Coran, persistée sur l'appareil. */
export function LearningProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<LearningState>(createDefaultLearningState);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const stateRef = useRef<LearningState>(state);

  useEffect(() => {
    let cancelled = false;
    void loadLearningState()
      .then((loaded) => {
        if (cancelled) return;
        stateRef.current = loaded;
        setState(loaded);
      })
      .catch(() => {
        if (!cancelled) setStorageError(true);
      })
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback(
    async (mutate: (current: LearningState) => LearningState): Promise<boolean> => {
      const next = mutate(stateRef.current);
      try {
        await saveLearningState(next);
      } catch {
        setStorageError(true);
        return false;
      }
      stateRef.current = next;
      setState(next);
      setStorageError(false);
      return true;
    },
    [],
  );

  const setVerseStatus = useCallback(
    (surah: number, verse: number, status: VerseStatus) =>
      update((current) => {
        const key = verseKey(surah, verse);
        const existing = current.verses[key];
        return {
          ...current,
          lastPosition: { surah, verse },
          streak: nextStreak(current.streak, dayKey()),
          verses: {
            ...current.verses,
            [key]: {
              status,
              repetitions:
                (existing?.repetitions ?? 0) + (status === 'memorized' ? 1 : 0),
              updatedAt: Date.now(),
            },
          },
        };
      }),
    [update],
  );

  const toggleFavorite = useCallback(
    (surah: number, verse: number) =>
      update((current) => {
        const key = verseKey(surah, verse);
        const favorites = current.favorites.includes(key)
          ? current.favorites.filter((item) => item !== key)
          : [...current.favorites, key];
        return { ...current, favorites };
      }),
    [update],
  );

  const setLastPosition = useCallback(
    (surah: number, verse: number) =>
      update((current) => ({ ...current, lastPosition: { surah, verse } })),
    [update],
  );

  const recordQuizAnswer = useCallback(
    (correct: boolean) =>
      update((current) => ({
        ...current,
        quiz: {
          correct: current.quiz.correct + (correct ? 1 : 0),
          total: current.quiz.total + 1,
        },
        streak: nextStreak(current.streak, dayKey()),
      })),
    [update],
  );

  const setKidMode = useCallback(
    (value: boolean) => update((current) => ({ ...current, kidMode: value })),
    [update],
  );

  const stats = useMemo<LearningStats>(() => {
    const values = Object.values(state.verses);
    return {
      memorized: values.filter((entry) => entry.status === 'memorized').length,
      learning: values.filter((entry) => entry.status === 'learning').length,
      review: values.filter((entry) => entry.status === 'review').length,
      favorites: state.favorites.length,
    };
  }, [state]);

  const value = useMemo<LearningContextValue>(
    () => ({
      state,
      hydrated,
      storageError,
      stats,
      setVerseStatus,
      toggleFavorite,
      setLastPosition,
      recordQuizAnswer,
      setKidMode,
    }),
    [
      state,
      hydrated,
      storageError,
      stats,
      setVerseStatus,
      toggleFavorite,
      setLastPosition,
      recordQuizAnswer,
      setKidMode,
    ],
  );

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearning(): LearningContextValue {
  const value = useContext(LearningContext);
  if (value === null) throw new Error('useLearning doit être utilisé dans <LearningProvider>.');
  return value;
}
