import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { useLearning } from '@/learning/LearningProvider';
import { progressBySurah, surahProgress } from '@/learning/progress';
import { getSurah, SURAHS } from '@/learning/quran';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';
import {
  AppText,
  Badge,
  Card,
  DetailHeader,
  Icon,
  ListItem,
  Screen,
  StateView,
  TextField,
} from '@/ui';
import { matchesSearch } from '@/utils/search';

function StatBox({ value, label }: { value: number; label: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        gap: 2,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.xs,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        backgroundColor: colors.surfaceContainer,
        alignItems: 'center',
      }}
    >
      <AppText variant="headlineMd" color={colors.primary}>
        {value}
      </AppText>
      <AppText variant="labelSm" color={colors.onSurfaceVariant} align="center">
        {label}
      </AppText>
    </View>
  );
}

/** Apprentissage du Coran : bibliothèque des sourates et reprise. */
export default function LearningLibraryScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const learning = useLearning();
  const [query, setQuery] = useState('');

  const progressMap = useMemo(() => progressBySurah(learning.state), [learning.state]);
  const last = learning.state.lastPosition;
  const lastSurah = last ? getSurah(last.surah) : undefined;
  const lastProgress = lastSurah ? surahProgress(lastSurah, progressMap) : null;

  const filtered = useMemo(
    () =>
      SURAHS.filter((surah) =>
        matchesSearch([surah.nameFr, surah.nameAr, String(surah.number)], query),
      ),
    [query],
  );

  if (!learning.hydrated) {
    return (
      <Screen header={<DetailHeader title={t('learning.title')} />} testID="screen-learning">
        <StateView kind="loading" title={t('learning.hydrating')} />
      </Screen>
    );
  }

  return (
    <Screen
      header={
        <DetailHeader title={t('learning.title')} subtitle={t('learning.subtitle')} />
      }
      contentContainerStyle={{ gap: spacing.md }}
      testID="screen-learning"
    >
      {lastSurah && last && lastProgress ? (
        <Card style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Badge label={t('learning.resume')} tone="gold" />
            <AppText variant="labelSm" color={colors.onSurfaceVariant}>
              {t('learning.progressPercent', { percent: lastProgress.percent })}
            </AppText>
          </View>
          <AppText variant="titleLg" color={colors.onSurface}>
            {lastSurah.nameFr}
          </AppText>
          <AppText variant="bodySm" color={colors.onSurfaceVariant}>
            {t('learning.resumeAt', { verse: last.verse })}
          </AppText>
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
                width: `${lastProgress.percent}%`,
                height: '100%',
                backgroundColor: colors.secondary,
              }}
            />
          </View>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/apprendre/verset/[surah]/[verse]',
                params: { surah: String(last.surah), verse: String(last.verse) },
              })
            }
            accessibilityRole="button"
            accessibilityLabel={t('learning.resume')}
            style={({ pressed }) => ({
              alignSelf: 'flex-start',
              minHeight: layout.touchMin,
              paddingHorizontal: spacing.lg,
              borderRadius: radius.md,
              backgroundColor: colors.secondary,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.85 : 1,
            })}
            testID="learning-resume"
          >
            <AppText variant="labelLg" color={colors.onSecondary}>
              {t('learning.resume')}
            </AppText>
          </Pressable>
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <StatBox value={learning.stats.memorized} label={t('learning.statsMemorized')} />
        <StatBox
          value={progressMap.size}
          label={t('learning.statsInProgress')}
        />
        <StatBox value={learning.state.streak.count} label={t('learning.statsStreak')} />
      </View>

      <Card padded={false}>
        <ListItem
          icon="star"
          title={t('learning.kidMode')}
          description={t('learning.kidModeDesc')}
          onPress={() => router.push('/apprendre/enfant')}
          testID="learning-kid-entry"
        />
      </Card>

      <TextField
        label={t('learning.searchPlaceholder')}
        value={query}
        onChangeText={setQuery}
        placeholder={t('learning.searchPlaceholder')}
        icon="search"
        testID="learning-search"
      />

      <AppText variant="titleLg" color={colors.onSurface}>
        {t('learning.surahs')}
      </AppText>

      <View style={{ gap: spacing.xs }}>
        {filtered.map((surah) => {
          const progress = surahProgress(surah, progressMap);
          const complete = progress.memorized >= surah.verseCount;
          return (
            <Pressable
              key={surah.number}
              onPress={() =>
                router.push({
                  pathname: '/apprendre/sourate/[surah]',
                  params: { surah: String(surah.number) },
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`${surah.nameFr}, ${t('learning.verses', { count: surah.verseCount })}, ${t('learning.progressPercent', { percent: progress.percent })}`}
              style={({ pressed }) => ({
                gap: spacing.xs,
                padding: spacing.sm,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: complete ? colors.secondary : colors.outlineVariant,
                backgroundColor: pressed ? colors.surfaceContainerHigh : colors.surfaceContainer,
              })}
              testID={`learning-surah-${surah.number}`}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: radius.md,
                    backgroundColor: colors.secondaryContainer,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <AppText variant="labelMd" color={colors.onSecondaryContainer}>
                    {surah.number}
                  </AppText>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText variant="titleMd" color={colors.onSurface} numberOfLines={1}>
                    {surah.nameFr}
                  </AppText>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <AppText variant="bodySm" color={colors.onSurfaceVariant} numberOfLines={1}>
                      {t('learning.verses', { count: surah.verseCount })}
                    </AppText>
                    <AppText variant="arabicLabel" color={colors.onSurfaceVariant} numberOfLines={1}>
                      {surah.nameAr}
                    </AppText>
                  </View>
                </View>
                {complete ? (
                  <Icon name="check_circle" size={22} color={colors.secondary} />
                ) : (
                  <AppText variant="labelSm" color={colors.onSurfaceVariant}>
                    {t('learning.progressPercent', { percent: progress.percent })}
                  </AppText>
                )}
              </View>
              <View
                style={{
                  height: 4,
                  borderRadius: radius.full,
                  backgroundColor: colors.surfaceContainerHigh,
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    width: `${progress.percent}%`,
                    height: '100%',
                    backgroundColor: colors.secondary,
                  }}
                />
              </View>
            </Pressable>
          );
        })}
      </View>

      {filtered.length === 0 ? (
        <StateView kind="empty" title={t('learning.noVerses')} />
      ) : null}

      {learning.storageError ? (
        <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
          {t('learning.storageError')}
        </AppText>
      ) : null}
    </Screen>
  );
}
