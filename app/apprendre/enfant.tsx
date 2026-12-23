import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useAudio } from '@/audio/AudioProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { useLearning } from '@/learning/LearningProvider';
import { audioUrl, getSurah, verseKey } from '@/learning/quran';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import {
  AppText,
  Card,
  DetailHeader,
  Icon,
  QuranText,
  Screen,
} from '@/ui';

const KID_SURAHS = [1, 112, 114] as const;

export default function KidsLearningScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const learning = useLearning();
  const audio = useAudio();
  const stars = Math.min(99, learning.stats.memorized);

  const last = learning.state.lastPosition;
  const surah = getSurah(last?.surah ?? 1) ?? getSurah(1);
  const verse = surah?.verses.find((item) => item.number === (last?.verse ?? 1)) ?? surah?.verses[0];

  const lessonPlaying =
    audio.isPlaying && audio.state.track?.trackId === (verse ? `learn-ar-${verseKey(surah?.number ?? 1, verse.number)}` : '');

  const playLesson = (): void => {
    if (!surah || !verse) return;
    const key = verseKey(surah.number, verse.number);
    if (audio.isPlaying && audio.state.track?.trackId === `learn-ar-${key}`) {
      audio.pause();
      return;
    }
    audio.playTrack({
      trackId: `learn-ar-${key}`,
      title: `${surah.nameFr} · ${verse.number}`,
      artist: t('app.name'),
      url: audioUrl('ar', key),
      isLocal: false,
    });
  };

  return (
    <Screen
      header={<DetailHeader title={t('learning.kidTitle')} subtitle={t('learning.kidSubtitle')} />}
      contentContainerStyle={{ gap: spacing.md }}
      testID="screen-learning-kids"
    >
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.xs,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs,
            borderRadius: radius.full,
            backgroundColor: colors.secondaryContainer,
          }}
        >
          <Icon name="star" size={18} color={colors.onSecondaryContainer} />
          <AppText variant="labelLg" color={colors.onSecondaryContainer}>
            {t('learning.kidStars', { count: stars })}
          </AppText>
        </View>
      </View>

      {surah && verse ? (
        <Card style={{ alignItems: 'center', gap: spacing.sm }}>
          <AppText variant="labelMd" color={colors.secondary}>
            {t('learning.kidLesson')}
          </AppText>
          <QuranText size="lg" align="center">
            {verse.ar}
          </QuranText>
          <AppText variant="bodyMd" color={colors.onSurfaceVariant} align="center">
            {verse.fr}
          </AppText>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.xs,
            }}
          >
            <Icon name="menu_book" size={16} color={colors.onSurfaceVariant} />
            <AppText variant="bodySm" color={colors.onSurfaceVariant}>
              {surah.nameFr} · {t('learning.verse', { number: verse.number })}
            </AppText>
          </View>
          <Pressable
            onPress={playLesson}
            accessibilityRole="button"
            accessibilityLabel={t('learning.playArabic')}
            style={{
              width: 64,
              height: 64,
              borderRadius: radius.full,
              backgroundColor: colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon
              name={lessonPlaying ? 'pause' : 'play_arrow'}
              size={34}
              color={colors.onPrimary}
            />
          </Pressable>
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', gap: spacing.xs, justifyContent: 'center' }}>
        {[1, 2, 3, 4].map((step) => (
          <View
            key={step}
            style={{
              width: 32,
              height: 32,
              borderRadius: radius.full,
              backgroundColor:
                step <= 2 ? colors.primary : step === 3 ? colors.secondary : colors.surfaceContainerHigh,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon
              name={step <= 3 ? (step === 3 ? 'star' : 'check') : 'lock'}
              size={16}
              color={step <= 3 ? (step === 3 ? colors.onSecondary : colors.onPrimary) : colors.onSurfaceVariant}
            />
          </View>
        ))}
      </View>

      <AppText variant="titleLg" color={colors.onSurface}>
        {t('learning.kidMySurahs')}
      </AppText>
      <View style={{ gap: spacing.xs }}>
        {KID_SURAHS.map((number) => {
          const item = getSurah(number);
          if (!item) return null;
          const done = item.verses.filter(
            (entry) => learning.state.verses[verseKey(item.number, entry.number)]?.status === 'memorized',
          ).length;
          return (
            <Card
              key={number}
              onPress={() =>
                router.push({
                  pathname: '/apprendre/sourate/[surah]',
                  params: { surah: String(item.number) },
                })
              }
              accessibilityLabel={`${item.nameFr}, ${done}/${item.verseCount}`}
              style={{ gap: spacing.xs }}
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
                    {item.number}
                  </AppText>
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="titleMd" color={colors.onSurface}>
                    {item.nameFr}
                  </AppText>
                  <AppText variant="bodySm" color={colors.onSurfaceVariant}>
                    {done}/{item.verseCount} · {t('learning.memorized')}
                  </AppText>
                </View>
                <Icon name="chevron_right" size={20} color={colors.outline} />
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
                    width: `${Math.round((done / item.verseCount) * 100)}%`,
                    height: '100%',
                    backgroundColor: colors.secondary,
                  }}
                />
              </View>
            </Card>
          );
        })}
      </View>

      <Card
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          backgroundColor: colors.primary,
        }}
      >
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: radius.full,
            backgroundColor: colors.secondary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="star" size={24} color={colors.onSecondary} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="titleMd" color={colors.onPrimary}>
            {t('learning.kidReward')}
          </AppText>
          <AppText variant="bodySm" color={colors.primaryContainer}>
            {t('learning.kidRewardDesc', { count: stars })}
          </AppText>
        </View>
      </Card>
    </Screen>
  );
}
