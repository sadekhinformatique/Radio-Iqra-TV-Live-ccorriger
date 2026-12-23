/** Génération des questions du quiz d'apprentissage. */

export interface QuizVerse {
  surah: number;
  verse: number;
  arabic: string;
  french: string;
}

export interface QuizQuestion {
  surah: number;
  verse: number;
  arabic: string;
  correct: string;
  options: string[];
  correctIndex: number;
}

function shuffle<T>(values: readonly T[], random: () => number): T[] {
  const copy = [...values];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    const current = copy[index] as T;
    copy[index] = copy[swap] as T;
    copy[swap] = current;
  }
  return copy;
}

/**
 * Construit `count` questions à choix multiples : le verset arabe est affiché,
 * l'utilisateur choisit sa traduction française parmi trois propositions.
 */
export function buildQuiz(
  verses: readonly QuizVerse[],
  count = 5,
  random: () => number = Math.random,
): QuizQuestion[] {
  const usable = verses.filter((verse) => verse.arabic.trim().length > 0 && verse.french.trim().length > 0);
  if (usable.length < 3) return [];
  const picked = shuffle(usable, random).slice(0, Math.min(count, usable.length));

  return picked.map((verse) => {
    const distractors = shuffle(
      usable.filter((candidate) => candidate.french !== verse.french),
      random,
    ).slice(0, 2);
    const options = shuffle(
      [verse.french, ...distractors.map((candidate) => candidate.french)],
      random,
    );
    return {
      surah: verse.surah,
      verse: verse.verse,
      arabic: verse.arabic,
      correct: verse.french,
      options,
      correctIndex: options.indexOf(verse.french),
    };
  });
}
