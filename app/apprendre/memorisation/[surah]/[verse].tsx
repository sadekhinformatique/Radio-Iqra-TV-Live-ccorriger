import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useAudio } from '@/audio/AudioProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { useLearning } from '@/learning/LearningProvider';
import { audioUrl, getSurah, verseKey } from '@/learning/quran';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import {
  AppText,
  Button,
  Card,
  DetailHeader,
  Icon,
  QuranText,
  Screen,
  StateView,
} from '@/ui';

export default function MemorizationScreen() {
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
  const [revealed, setRevealed] = useState(false);

  if (!surah || !verse) {
    return (
      <Screen header={<DetailHeader title={t('learning.memorization')} />}>
        <StateView
          kind="empty"
          title={t('learning.noVerses')}
          actionLabel={t('common.back')}
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const key = verseKey(surah.number, verse.number);
  const trackAr = `learn-ar-${key}`;
  const trackFr = `learn-fr-${key}`;
  const arPlaying = audio.isPlaying && audio.state.track?.trackId === trackAr;
  const frPlaying = audio.isPlaying && audio.state.track?.trackId === trackFr;

  const play = (set: 'ar' | 'fr'): void => {
    const trackId = set === 'ar' ? trackAr : trackFr;
    if (audio.state.track?.trackId === trackId && audio.isPlaying) {
      audio.pause();
      return;
    }
    audio.playTrack({
      trackId,
      title: `${surah.nameFr} · ${verse.number}`,
      artist: t('app.name'),
      url: audioUrl(set, key),
      isLocal: false,
    });
  };

  const finish = (status: 'memorized' | 'review'): void => {
    void learning.setVerseStatus(surah.number, verse.number, status).then((saved) => {
      if (saved) router.back();
    });
  };

  const dots = [1, 2, 3, 4, 5].map((step) => (
    <View
      key={step}
      style={{
        width: 8,
        height: 8,
        borderRadius: radius.full,
        backgroundColor: revealed || step <= 2 ? colors.secondary : colors.outlineVariant,
      }}
    />
  ));

  return (
    <Screen
      header={
        <DetailHeader
          title={t('learning.memorization')}
          subtitle={`${surah.nameFr} · ${surah.number}:${verse.number}`}
        />
      }
      contentContainerStyle={{ gap: spacing.sm }}
      testID="screen-learning-memorization"
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText variant="labelLg" color={colors.onSurface}>
          {t('learning.repeatCount', { current: revealed ? 5 : 2, total: 5 })}
        </AppText>
        <View style={{ flexDirection: 'row', gap: 6 }}>{dots}</View>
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
            width: revealed ? '100%' : '40%',
            height: '100%',
            backgroundColor: colors.secondary,
          }}
        />
      </View>

      <Card style={{ gap: spacing.md, minHeight: 190, justifyContent: 'center' }}>
        {revealed ? (
          <>
            <QuranText size="lg">{verse.ar}</QuranText>
            <View style={{ height: 1, backgroundColor: colors.outlineVariant }} />
            <AppText variant="bodyLg" color={colors.onSurfaceVariant}>
              {verse.fr}
            </AppText>
          </>
        ) : (
          <View style={{ alignItems: 'center', gap: spacing.sm }}>
            <Icon name="lock" size={36} color={colors.outline} />
            <AppText variant="titleMd" color={colors.onSurfaceVariant} align="center">
              {t('learning.reveal')}
            </AppText>
            <AppText variant="bodySm" color={colors.onSurfaceVariant} align="center">
              {t('learning.selfAssessment')}
            </AppText>
          </View>
        )}
      </Card>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button
          label={t('learning.playArabic')}
          onPress={() => play('ar')}
          variant={arPlaying ? 'secondary' : 'outline'}
          icon={arPlaying ? 'pause' : 'play_arrow'}
          style={{ flex: 1 }}
        />
        <Button
          label={t('learning.playFrench')}
          onPress={() => play('fr')}
          variant={frPlaying ? 'secondary' : 'outline'}
          icon={frPlaying ? 'pause' : 'play_arrow'}
          style={{ flex: 1 }}
        />
      </View>

      <Button
        label={revealed ? t('learning.hide') : t('learning.reveal')}
        onPress={() => setRevealed((value) => !value)}
        variant="ghost"
        icon={revealed ? 'close' : 'visibility'}
        testID="learning-reveal"
      />

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button
          label={t('learning.markReview')}
          onPress={() => finish('review')}
          variant="outline"
          icon="refresh"
          style={{ flex: 1 }}
        />
        <Button
          label={t('learning.knowIt')}
          onPress={() => finish('memorized')}
          variant="secondary"
          icon="check_circle"
          style={{ flex: 1 }}
        />
      </View>

      <AppText variant="bodySm" color={colors.onSurfaceVariant}>
        {t('learning.selfAssessment')}
      </AppText>
    </Screen>
  );
}
