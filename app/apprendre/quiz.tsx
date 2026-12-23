import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { useLearning } from '@/learning/LearningProvider';
import { buildQuiz, type QuizVerse } from '@/learning/quiz';
import { SURAHS } from '@/learning/quran';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import {
  AppText,
  Button,
  Card,
  DetailHeader,
  QuranText,
  Screen,
  StateView,
} from '@/ui';

const QUESTIONS = 5;

export default function QuizScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const learning = useLearning();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const pool = useMemo<QuizVerse[]>(
    () =>
      SURAHS.flatMap((surah) =>
        surah.verses.map((verse) => ({
          surah: surah.number,
          verse: verse.number,
          arabic: verse.ar,
          french: verse.fr,
        })),
      ),
    [],
  );

  const [questions, setQuestions] = useState(() => buildQuiz(pool, QUESTIONS));
  const question = questions[index];
  const finished = index >= questions.length;

  if (questions.length === 0) {
    return (
      <Screen header={<DetailHeader title={t('learning.quiz')} />}>
        <StateView kind="empty" title={t('learning.noVerses')} />
      </Screen>
    );
  }

  const choose = (option: number): void => {
    if (selected !== null || !question) return;
    setSelected(option);
    const correct = option === question.correctIndex;
    if (correct) setScore((value) => value + 1);
    void learning.recordQuizAnswer(correct);
  };

  const next = (): void => {
    setSelected(null);
    setIndex((value) => value + 1);
  };

  const restart = (): void => {
    setQuestions(buildQuiz(pool, QUESTIONS));
    setIndex(0);
    setSelected(null);
    setScore(0);
  };

  return (
    <Screen
      header={<DetailHeader title={t('learning.quiz')} subtitle={t('learning.progression')} />}
      contentContainerStyle={{ gap: spacing.md }}
      testID="screen-learning-quiz"
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText variant="labelLg" color={colors.onSurface}>
          {t('learning.verseOf', {
            verse: Math.min(index + 1, questions.length),
            total: questions.length,
          })}
        </AppText>
        <AppText variant="labelMd" color={colors.secondary}>
          {score} / {questions.length}
        </AppText>
      </View>
      <View
        style={{
          height: 6,
          borderRadius: radius.full,
          backgroundColor: colors.surfaceContainerHigh,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            width: `${((finished ? questions.length : index) / questions.length) * 100}%`,
            height: '100%',
            backgroundColor: colors.secondary,
          }}
        />
      </View>

      {finished ? (
        <Card style={{ gap: spacing.md, alignItems: 'center' }}>
          <AppText variant="headlineMd" color={colors.onSurface} align="center">
            {t('learning.quizScore', { correct: score, total: questions.length })}
          </AppText>
          <AppText variant="bodyMd" color={colors.onSurfaceVariant} align="center">
            {t('learning.streakDays', { count: learning.state.streak.count })}
          </AppText>
          <Button
            label={t('learning.quizRestart')}
            onPress={restart}
            icon="refresh"
            fullWidth
            testID="learning-quiz-restart"
          />
        </Card>
      ) : question ? (
        <>
          <Card style={{ gap: spacing.sm }}>
            <QuranText size="lg">{question.arabic}</QuranText>
            <AppText variant="bodySm" color={colors.onSurfaceVariant}>
              {t('learning.verse', { number: question.verse })}
            </AppText>
          </Card>

          <AppText variant="titleLg" color={colors.onSurface}>
            {t('learning.quizQuestion')}
          </AppText>

          <View style={{ gap: spacing.sm }}>
            {question.options.map((option, optionIndex) => {
              const isCorrect = optionIndex === question.correctIndex;
              const chosen = selected === optionIndex;
              const showCorrect = selected !== null && isCorrect;
              const showWrong = chosen && !isCorrect;
              return (
                <Pressable
                  key={option}
                  onPress={() => choose(optionIndex)}
                  disabled={selected !== null}
                  accessibilityRole="button"
                  accessibilityState={{ selected: chosen, disabled: selected !== null }}
                  style={{
                    minHeight: 56,
                    padding: spacing.md,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: showCorrect
                      ? colors.secondary
                      : showWrong
                        ? colors.error
                        : colors.outlineVariant,
                    backgroundColor: showCorrect
                      ? colors.secondaryContainer
                      : showWrong
                        ? colors.errorContainer
                        : colors.surfaceContainer,
                  }}
                  testID={`learning-quiz-option-${optionIndex}`}
                >
                  <AppText
                    variant="bodyMd"
                    color={
                      showCorrect
                        ? colors.onSecondaryContainer
                        : showWrong
                          ? colors.onErrorContainer
                          : colors.onSurface
                    }
                  >
                    {option}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          {selected !== null ? (
            <AppText
              variant="titleMd"
              color={selected === question.correctIndex ? colors.secondary : colors.error}
              accessibilityRole="alert"
            >
              {selected === question.correctIndex
                ? t('learning.quizCorrect')
                : t('learning.quizWrong')}
            </AppText>
          ) : null}

          {selected !== null ? (
            <Button
              label={t('learning.quizNext')}
              onPress={next}
              icon="arrow_forward"
              iconPosition="end"
              fullWidth
              testID="learning-quiz-next"
            />
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}
