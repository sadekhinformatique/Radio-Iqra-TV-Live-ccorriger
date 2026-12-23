import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { useAudio } from '@/audio/AudioProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { useLearning } from '@/learning/LearningProvider';
import { adjacentVerse, audioUrl, getSurah, verseKey } from '@/learning/quran';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import {
  AppText,
  Badge,
  Button,
  Card,
  DetailHeader,
  Icon,
  IconButton,
  QuranText,
  Screen,
  StateView,
} from '@/ui';

type AudioSet = 'ar' | 'fr';

const REPEAT_OPTIONS = [1, 3, 5] as const;
const RATE_OPTIONS = [0.75, 1, 1.25] as const;

export default function VerseLearningScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const learning = useLearning();
  const audio = useAudio();
  const params = useLocalSearchParams<{
    surah?: string | string[];
    verse?: string | string[];
  }>();
  const surahParam = Array.isArray(params.surah) ? params.surah[0] : params.surah;
  const verseParam = Array.isArray(params.verse) ? params.verse[0] : params.verse;
  const surah = getSurah(Number(surahParam ?? 0));
  const verse = surah?.verses.find((item) => item.number === Number(verseParam ?? 0));

  const [repeat, setRepeat] = useState<(typeof REPEAT_OPTIONS)[number]>(1);
  const [rate, setRate] = useState<(typeof RATE_OPTIONS)[number]>(1);
  const remaining = useRef(1);
  const lastSet = useRef<AudioSet>('ar');
  const previousPhase = useRef(audio.state.phase);

  const key = surah && verse ? verseKey(surah.number, verse.number) : '';
  const entry = key ? learning.state.verses[key] : undefined;
  const favorite = key ? learning.state.favorites.includes(key) : false;
  const setLastPosition = learning.setLastPosition;

  useEffect(() => {
    if (surah && verse) void setLastPosition(surah.number, verse.number);
  }, [surah, verse, setLastPosition]);

  useEffect(() => {
    const phase = audio.state.phase;
    if (previousPhase.current !== 'ended' && phase === 'ended' && remaining.current > 1 && surah && verse) {
      remaining.current -= 1;
      const nextKey = verseKey(surah.number, verse.number);
      audio.playTrack({
        trackId: `learn-${lastSet.current}-${nextKey}`,
        title: `${surah.nameFr} · ${verse.number}`,
        artist: t('app.name'),
        url: audioUrl(lastSet.current, nextKey),
        isLocal: false,
      });
    }
    previousPhase.current = phase;
  }, [audio, surah, verse, t]);

  const setRateRef = useRef(audio.setRate);
  useEffect(() => {
    setRateRef.current = audio.setRate;
  }, [audio.setRate]);
  useEffect(() => {
    return () => {
      setRateRef.current(1);
    };
  }, []);

  if (!surah || !verse) {
    return (
      <Screen header={<DetailHeader title={t('learning.title')} />} testID="screen-learning-verse">
        <StateView
          kind="empty"
          title={t('learning.noVerses')}
          actionLabel={t('common.back')}
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const trackAr = `learn-ar-${key}`;
  const trackFr = `learn-fr-${key}`;
  const currentTrack = audio.state.track?.trackId;
  const arPlaying = audio.isPlaying && currentTrack === trackAr;
  const frPlaying = audio.isPlaying && currentTrack === trackFr;
  const showProgress = currentTrack === trackAr || currentTrack === trackFr;
  const percent =
    showProgress && audio.duration > 0
      ? Math.min(100, (audio.position / audio.duration) * 100)
      : 0;

  const play = (set: AudioSet): void => {
    const trackId = set === 'ar' ? trackAr : trackFr;
    if (currentTrack === trackId) {
      if (audio.isPlaying) audio.pause();
      else if (audio.state.phase === 'paused') audio.resume();
      else {
        remaining.current = repeat;
        audio.playTrack({
          trackId,
          title: `${surah.nameFr} · ${verse.number}`,
          artist: t('app.name'),
          url: audioUrl(set, key),
          isLocal: false,
        });
      }
      return;
    }
    remaining.current = repeat;
    lastSet.current = set;
    audio.playTrack({
      trackId,
      title: `${surah.nameFr} · ${verse.number}`,
      artist: t('app.name'),
      url: audioUrl(set, key),
      isLocal: false,
    });
  };

  const changeRate = (value: (typeof RATE_OPTIONS)[number]): void => {
    setRate(value);
    audio.setRate(value);
  };

  const mark = (status: 'memorized' | 'review'): void => {
    void learning.setVerseStatus(surah.number, verse.number, status);
  };

  const moveTo = (delta: 1 | -1): void => {
    const target = adjacentVerse(surah.number, verse.number, delta);
    if (!target) return;
    router.replace({
      pathname: '/apprendre/verset/[surah]/[verse]',
      params: { surah: String(target.surah), verse: String(target.verse) },
    });
  };

  const statusLabel =
    entry?.status === 'memorized'
      ? t('learning.memorized')
      : entry?.status === 'review'
        ? t('learning.review')
        : entry?.status === 'learning'
          ? t('learning.inProgress')
          : t('learning.notStarted');

  return (
    <Screen
      header={
        <DetailHeader
          title={`${surah.nameFr} · ${surah.number}:${verse.number}`}
          subtitle={t('learning.verseOf', { verse: verse.number, total: surah.verseCount })}
          trailing={
            <IconButton
              icon={favorite ? 'favorite' : 'favorite_border'}
              onPress={() => void learning.toggleFavorite(surah.number, verse.number)}
              accessibilityLabel={
                favorite ? t('learning.favoriteRemoveA11y') : t('learning.favoriteAddA11y')
              }
              accessibilityState={{ selected: favorite }}
              color={favorite ? colors.secondary : colors.onSurfaceVariant}
              testID="learning-favorite"
            />
          }
        />
      }
      contentContainerStyle={{ gap: spacing.sm }}
      testID="screen-learning-verse"
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <Badge label={statusLabel} tone={entry?.status === 'memorized' ? 'gold' : 'neutral'} />
        <AppText variant="bodySm" color={colors.onSurfaceVariant}>
          {repeat > 1 ? t('learning.repeat', { count: repeat }) : ''}
        </AppText>
      </View>

      <Card style={{ gap: spacing.xs }}>
        <AppText variant="labelSm" color={colors.secondary}>
          {t('learning.arabicText')}
        </AppText>
        <QuranText size="lg" testID="learning-verse-arabic">{verse.ar}</QuranText>
      </Card>

      <Card style={{ gap: spacing.xs }}>
        <AppText variant="labelSm" color={colors.secondary}>
          {t('learning.frenchText')}
        </AppText>
        <AppText variant="bodyLg" color={colors.onSurface}>
          {verse.fr}
        </AppText>
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <AppText variant="titleMd" color={colors.onSurface}>
          {t('learning.audioVerse')}
        </AppText>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Pressable
            onPress={() => play('ar')}
            accessibilityRole="button"
            accessibilityLabel={`${t('learning.playArabic')} · ${t('learning.audioVerse')}`}
            accessibilityState={{ selected: arPlaying }}
            style={({ pressed }) => ({
              flex: 1,
              gap: 2,
              minHeight: 68,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: arPlaying ? colors.secondary : colors.outlineVariant,
              backgroundColor: arPlaying ? colors.secondaryContainer : colors.surfaceContainerLow,
              opacity: pressed ? 0.85 : 1,
            })}
            testID="learning-audio-ar"
          >
            <Icon
              name={arPlaying ? 'pause' : 'play_arrow'}
              size={24}
              color={arPlaying ? colors.onSecondaryContainer : colors.primary}
            />
            <AppText
              variant="labelMd"
              color={arPlaying ? colors.onSecondaryContainer : colors.onSurface}
            >
              {t('learning.playArabic')}
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => play('fr')}
            accessibilityRole="button"
            accessibilityLabel={`${t('learning.playFrench')} · ${t('learning.audioVerse')}`}
            accessibilityState={{ selected: frPlaying }}
            style={({ pressed }) => ({
              flex: 1,
              gap: 2,
              minHeight: 68,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: frPlaying ? colors.secondary : colors.outlineVariant,
              backgroundColor: frPlaying ? colors.secondaryContainer : colors.surfaceContainerLow,
              opacity: pressed ? 0.85 : 1,
            })}
            testID="learning-audio-fr"
          >
            <Icon
              name={frPlaying ? 'pause' : 'play_arrow'}
              size={24}
              color={frPlaying ? colors.onSecondaryContainer : colors.primary}
            />
            <AppText
              variant="labelMd"
              color={frPlaying ? colors.onSecondaryContainer : colors.onSurface}
            >
              {t('learning.playFrench')}
            </AppText>
          </Pressable>
        </View>

        <View
          style={{
            height: 5,
            borderRadius: radius.full,
            backgroundColor: colors.surfaceContainerHigh,
            overflow: 'hidden',
          }}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
        >
          <View
            style={{
              width: `${percent}%`,
              height: '100%',
              backgroundColor: colors.secondary,
            }}
          />
        </View>

        <AppText variant="labelSm" color={colors.onSurfaceVariant}>
          {t('learning.repeat', { count: repeat })}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {REPEAT_OPTIONS.map((value) => (
            <Pressable
              key={value}
              onPress={() => {
                setRepeat(value);
                remaining.current = value;
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: repeat === value }}
              style={{
                minHeight: 40,
                paddingHorizontal: spacing.md,
                borderRadius: radius.full,
                borderWidth: 1,
                borderColor: repeat === value ? colors.primary : colors.outlineVariant,
                backgroundColor: repeat === value ? colors.primary : colors.surfaceContainer,
                justifyContent: 'center',
              }}
            >
              <AppText
                variant="labelMd"
                color={repeat === value ? colors.onPrimary : colors.onSurfaceVariant}
              >
                {value}×
              </AppText>
            </Pressable>
          ))}
        </View>

        <AppText variant="labelSm" color={colors.onSurfaceVariant}>
          {t('learning.speed', { rate })}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {RATE_OPTIONS.map((value) => (
            <Pressable
              key={value}
              onPress={() => changeRate(value)}
              accessibilityRole="button"
              accessibilityState={{ selected: rate === value }}
              style={{
                minHeight: 40,
                paddingHorizontal: spacing.md,
                borderRadius: radius.full,
                borderWidth: 1,
                borderColor: rate === value ? colors.primary : colors.outlineVariant,
                backgroundColor: rate === value ? colors.primary : colors.surfaceContainer,
                justifyContent: 'center',
              }}
            >
              <AppText
                variant="labelMd"
                color={rate === value ? colors.onPrimary : colors.onSurfaceVariant}
              >
                {value}×
              </AppText>
            </Pressable>
          ))}
        </View>

        <AppText variant="bodySm" color={colors.onSurfaceVariant}>
          {t('learning.audioSourceNote')}
        </AppText>
      </Card>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button
          label={t('learning.markLearned')}
          onPress={() => mark('memorized')}
          variant="secondary"
          icon="check_circle"
          style={{ flex: 1 }}
          testID="learning-mark-learned"
        />
        <Button
          label={t('learning.markReview')}
          onPress={() => mark('review')}
          variant="outline"
          icon="refresh"
          testID="learning-mark-review"
        />
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button
          label={t('learning.memorization')}
          onPress={() =>
            router.push({
              pathname: '/apprendre/memorisation/[surah]/[verse]',
              params: { surah: String(surah.number), verse: String(verse.number) },
            })
          }
          variant="ghost"
          icon="visibility"
          style={{ flex: 1 }}
          accessibilityLabel={t('learning.memorizeA11y')}
          testID="learning-open-memorization"
        />
        <Button
          label={t('learning.recitation')}
          onPress={() =>
            router.push({
              pathname: '/apprendre/recitation/[surah]/[verse]',
              params: { surah: String(surah.number), verse: String(verse.number) },
            })
          }
          variant="ghost"
          icon="record_voice_over"
          style={{ flex: 1 }}
          accessibilityLabel={t('learning.reciteA11y')}
          testID="learning-open-recitation"
        />
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: spacing.sm,
        }}
      >
        <Button
          label={t('learning.previous')}
          onPress={() => moveTo(-1)}
          variant="ghost"
          icon="chevron_left"
          disabled={adjacentVerse(surah.number, verse.number, -1) === null}
        />
        <Button
          label={t('learning.next')}
          onPress={() => moveTo(1)}
          variant="ghost"
          icon="chevron_right"
          iconPosition="end"
          disabled={adjacentVerse(surah.number, verse.number, 1) === null}
        />
      </View>

      {learning.storageError ? (
        <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
          {t('learning.storageError')}
        </AppText>
      ) : null}
    </Screen>
  );
}
