import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';

import { useAudio } from '@/audio/AudioProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { useLearning } from '@/learning/LearningProvider';
import { audioUrl, getSurah, verseKey, type QuranVerse } from '@/learning/quran';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';
import {
  AppText,
  Card,
  DetailHeader,
  Icon,
  IconButton,
  QuranText,
  Screen,
  StateView,
} from '@/ui';

type Filter = 'all' | 'memorized' | 'review' | 'favorites';

export default function SurahScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const learning = useLearning();
  const audio = useAudio();
  const params = useLocalSearchParams<{ surah?: string | string[] }>();
  const raw = Array.isArray(params.surah) ? params.surah[0] : params.surah;
  const surahNumber = Number(raw ?? 0);
  const surah = getSurah(surahNumber);
  const [filter, setFilter] = useState<Filter>('all');

  const memorized = useMemo(() => {
    if (!surah) return 0;
    return surah.verses.filter(
      (verse) =>
        learning.state.verses[verseKey(surah.number, verse.number)]?.status === 'memorized',
    ).length;
  }, [surah, learning.state.verses]);

  const filtered = useMemo(() => {
    if (!surah) return [];
    return surah.verses.filter((verse) => {
      const key = verseKey(surah.number, verse.number);
      const entry = learning.state.verses[key];
      if (filter === 'memorized') return entry?.status === 'memorized';
      if (filter === 'review') return entry?.status === 'review' || entry?.status === 'learning';
      if (filter === 'favorites') return learning.state.favorites.includes(key);
      return true;
    });
  }, [surah, filter, learning.state]);

  if (!surah) {
    return (
      <Screen header={<DetailHeader title={t('learning.title')} />} testID="screen-learning-surah">
        <StateView
          kind="empty"
          title={t('learning.noVerses')}
          actionLabel={t('common.back')}
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const percent = Math.round((memorized / surah.verseCount) * 100);
  const fullKey = String(surah.number).padStart(3, '0');
  const fullTrackId = `learn-full-${fullKey}`;
  const fullPlaying = audio.isPlaying && audio.state.track?.trackId === fullTrackId;

  const playFullSurah = (): void => {
    if (fullPlaying) {
      audio.pause();
      return;
    }
    audio.playTrack({
      trackId: fullTrackId,
      title: `${surah.nameFr} · ${t('learning.completeSurah')}`,
      artist: t('app.name'),
      url: audioUrl('full', fullKey),
      isLocal: false,
    });
  };

  const playVerse = (verse: QuranVerse): void => {
    const key = verseKey(surah.number, verse.number);
    const trackId = `learn-ar-${key}`;
    if (audio.isPlaying && audio.state.track?.trackId === trackId) {
      audio.pause();
      return;
    }
    audio.playTrack({
      trackId,
      title: `${surah.nameFr} · ${verse.number}`,
      artist: t('app.name'),
      url: audioUrl('ar', key),
      isLocal: false,
    });
  };

  const filters: readonly { value: Filter; label: string }[] = [
    { value: 'all', label: t('learning.filterAll') },
    { value: 'memorized', label: t('learning.filterLearned') },
    { value: 'review', label: t('learning.filterReview') },
    { value: 'favorites', label: t('learning.filterFavorites') },
  ];

  return (
    <Screen
      header={
        <DetailHeader
          title={surah.nameFr}
          subtitle={t('learning.verses', { count: surah.verseCount })}
        />
      }
      scroll={false}
      contentContainerStyle={{ gap: spacing.sm }}
      testID="screen-learning-surah"
    >
      <Card style={{ alignItems: 'center', gap: spacing.xs }}>
        <QuranText size="lg" align="center">
          {surah.nameAr}
        </QuranText>
        <AppText variant="headlineMd" color={colors.onSurface} align="center">
          {surah.nameFr}
        </AppText>
        <AppText variant="bodySm" color={colors.onSurfaceVariant} align="center">
          {t('learning.verses', { count: surah.verseCount })} · {percent} %
        </AppText>
        <View
          style={{
            width: '100%',
            height: 6,
            borderRadius: radius.full,
            backgroundColor: colors.surfaceContainerHigh,
            overflow: 'hidden',
            marginTop: spacing.xs,
          }}
        >
          <View
            style={{ width: `${percent}%`, height: '100%', backgroundColor: colors.secondary }}
          />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
          <IconButton
            icon={fullPlaying ? 'pause' : 'play_arrow'}
            onPress={playFullSurah}
            accessibilityLabel={t('learning.listenSurah')}
            color={colors.onPrimary}
            backgroundColor={colors.primary}
            borderColor={colors.primary}
            testID="learning-play-full"
          />
          <View style={{ justifyContent: 'center' }}>
            <AppText variant="labelLg" color={colors.onSurface}>
              {t('learning.listenSurah')}
            </AppText>
            <AppText variant="bodySm" color={colors.onSurfaceVariant}>
              {t('learning.completeSurah')}
            </AppText>
          </View>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {filters.map((item) => {
          const active = filter === item.value;
          return (
            <Pressable
              key={item.value}
              onPress={() => setFilter(item.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={{
                minHeight: 40,
                paddingHorizontal: spacing.md,
                borderRadius: radius.full,
                borderWidth: 1,
                borderColor: active ? colors.primary : colors.outlineVariant,
                backgroundColor: active ? colors.primary : colors.surfaceContainer,
                justifyContent: 'center',
              }}
            >
              <AppText
                variant="labelMd"
                color={active ? colors.onPrimary : colors.onSurfaceVariant}
              >
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.number)}
        style={{ flex: 1 }}
        contentContainerStyle={{
          gap: spacing.xs,
          paddingBottom: layout.contentBottomPadding,
        }}
        ListEmptyComponent={
          <StateView kind="empty" title={t('learning.emptyFilter')} compact />
        }
        renderItem={({ item }) => {
          const key = verseKey(surah.number, item.number);
          const entry = learning.state.verses[key];
          const favorite = learning.state.favorites.includes(key);
          const trackId = `learn-ar-${key}`;
          const playing = audio.isPlaying && audio.state.track?.trackId === trackId;
          const status =
            entry?.status === 'memorized'
              ? t('learning.memorized')
              : entry?.status === 'review'
                ? t('learning.review')
                : entry?.status === 'learning'
                  ? t('learning.inProgress')
                  : t('learning.notStarted');
          return (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.sm,
                paddingVertical: spacing.xs,
                paddingHorizontal: spacing.sm,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: entry ? colors.secondary : colors.outlineVariant,
                backgroundColor: colors.surfaceContainer,
              }}
            >
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: '/apprendre/verset/[surah]/[verse]',
                    params: { surah: String(surah.number), verse: String(item.number) },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`${t('learning.verse', { number: item.number })}, ${status}`}
                testID={`learning-verse-${item.number}`}
                style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: layout.touchMin }}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: radius.full,
                    backgroundColor: entry ? colors.secondaryContainer : colors.surfaceContainerHigh,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <AppText
                    variant="labelSm"
                    color={entry ? colors.onSecondaryContainer : colors.onSurfaceVariant}
                  >
                    {item.number}
                  </AppText>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText variant="titleMd" color={colors.onSurface}>
                    {t('learning.verse', { number: item.number })}
                  </AppText>
                  <AppText variant="bodySm" color={colors.onSurfaceVariant}>
                    {status}
                    {favorite ? ' · ★' : ''}
                  </AppText>
                </View>
              </Pressable>
              <IconButton
                icon={playing ? 'pause' : 'play_arrow'}
                onPress={() => playVerse(item)}
                accessibilityLabel={t('learning.playArabic')}
                color={colors.primary}
                testID={`learning-verse-play-${item.number}`}
              />
              <Icon name="chevron_right" size={20} color={colors.outline} />
            </View>
          );
        }}
      />
    </Screen>
  );
}
