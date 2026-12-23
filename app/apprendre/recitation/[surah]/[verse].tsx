import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { Directory, File, Paths } from 'expo-file-system';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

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
  WebVersionNotice,
} from '@/ui';

function formatMillis(value: number): string {
  const total = Math.max(0, Math.floor(value / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** Sur le web, l'enregistrement n'est pas proposé : encart vers l'application mobile. */
function WebRecitationScreen() {
  const { t } = useI18n();
  return (
    <Screen
      header={<DetailHeader title={t('learning.recitation')} />}
      testID="screen-learning-recitation"
    >
      <WebVersionNotice message={t('web.recordingMessage')} />
    </Screen>
  );
}

export default function RecitationScreen() {
  return Platform.OS === 'web' ? <WebRecitationScreen /> : <NativeRecitationScreen />;
}

function NativeRecitationScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const learning = useLearning();
  const audio = useAudio();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const params = useLocalSearchParams<{
    surah?: string | string[];
    verse?: string | string[];
  }>();
  const surahParam = Array.isArray(params.surah) ? params.surah[0] : params.surah;
  const verseParam = Array.isArray(params.verse) ? params.verse[0] : params.verse;
  const surah = getSurah(Number(surahParam ?? 0));
  const verse = surah?.verses.find((item) => item.number === Number(verseParam ?? 0));
  const [savedUri, setSavedUri] = useState<string | null>(null);
  const [error, setError] = useState<'denied' | 'unavailable' | null>(null);

  useEffect(() => {
    return () => {
      void recorder.stop().catch(() => undefined);
    };
  }, [recorder]);

  if (!surah || !verse) {
    return (
      <Screen header={<DetailHeader title={t('learning.recitation')} />}>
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
  const modelTrack = `learn-ar-${key}`;
  const recordingTrack = `learn-rec-${key}`;
  const modelPlaying = audio.isPlaying && audio.state.track?.trackId === modelTrack;
  const recordingPlaying = audio.isPlaying && audio.state.track?.trackId === recordingTrack;

  const startRecording = async (): Promise<void> => {
    setError(null);
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setError('denied');
      return;
    }
    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      setError('unavailable');
    }
  };

  const stopRecording = async (): Promise<void> => {
    try {
      await recorder.stop();
      const source = recorder.uri;
      if (source) {
        const directory = new Directory(Paths.document, 'recitations');
        if (!directory.exists) directory.create();
        const target = new File(directory, `${key}-${Date.now()}.m4a`);
        await new File(source).copy(target);
        setSavedUri(target.uri);
      }
    } catch {
      setError('unavailable');
    } finally {
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(
        () => undefined,
      );
    }
  };

  const play = (kind: 'model' | 'recording'): void => {
    if (kind === 'recording' && !savedUri) return;
    const trackId = kind === 'model' ? modelTrack : recordingTrack;
    if (audio.state.track?.trackId === trackId && audio.isPlaying) {
      audio.pause();
      return;
    }
    audio.playTrack({
      trackId,
      title: `${surah.nameFr} · ${verse.number}`,
      artist: kind === 'model' ? t('learning.playArabic') : t('learning.recitation'),
      url: kind === 'model' ? audioUrl('ar', key) : (savedUri as string),
      isLocal: kind === 'recording',
    });
  };

  const finish = (status: 'memorized' | 'review'): void => {
    void learning.setVerseStatus(surah.number, verse.number, status).then((saved) => {
      if (saved) router.back();
    });
  };

  return (
    <Screen
      header={
        <DetailHeader
          title={t('learning.recitation')}
          subtitle={`${surah.nameFr} · ${surah.number}:${verse.number}`}
        />
      }
      contentContainerStyle={{ gap: spacing.sm }}
      testID="screen-learning-recitation"
    >
      <Card style={{ gap: spacing.sm }}>
        <QuranText size="md">{verse.ar}</QuranText>
        <AppText variant="bodySm" color={colors.onSurfaceVariant}>
          {verse.fr}
        </AppText>
      </Card>

      <Card style={{ gap: spacing.sm, alignItems: 'center' }}>
        <AppText variant="titleMd" color={colors.onSurface}>
          {t('learning.recitation')}
        </AppText>

        <Pressable
          onPress={() => {
            if (recorderState.isRecording) void stopRecording();
            else void startRecording();
          }}
          accessibilityRole="button"
          accessibilityLabel={
            recorderState.isRecording ? t('learning.recordStop') : t('learning.recordStart')
          }
          style={{
            width: 76,
            height: 76,
            borderRadius: radius.full,
            backgroundColor: recorderState.isRecording ? colors.errorContainer : colors.error,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          testID="learning-record"
        >
          <Icon
            name={recorderState.isRecording ? 'stop' : 'record_voice_over'}
            size={34}
            color={recorderState.isRecording ? colors.onErrorContainer : colors.onError}
          />
        </Pressable>

        <AppText variant="headlineMd" color={colors.onSurface}>
          {formatMillis(recorderState.durationMillis)}
        </AppText>
        <AppText variant="bodySm" color={colors.onSurfaceVariant}>
          {recorderState.isRecording ? t('learning.recording') : t('learning.recordStart')}
        </AppText>

        {error ? (
          <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
            {error === 'denied' ? t('learning.micDenied') : t('learning.micUnavailable')}
          </AppText>
        ) : null}

        <View style={{ flexDirection: 'row', gap: spacing.sm, width: '100%' }}>
          <Button
            label={t('learning.playArabic')}
            onPress={() => play('model')}
            variant={modelPlaying ? 'secondary' : 'outline'}
            icon={modelPlaying ? 'pause' : 'play_arrow'}
            style={{ flex: 1 }}
          />
          <Button
            label={t('learning.recitation')}
            onPress={() => play('recording')}
            variant={recordingPlaying ? 'secondary' : 'outline'}
            icon={recordingPlaying ? 'pause' : 'play_arrow'}
            disabled={!savedUri}
            style={{ flex: 1 }}
          />
        </View>

        {savedUri ? (
          <Button
            label={t('learning.retryRecording')}
            onPress={() => {
              setSavedUri(null);
              void startRecording();
            }}
            variant="ghost"
            icon="refresh"
          />
        ) : null}

        <AppText variant="bodySm" color={colors.onSurfaceVariant} align="center">
          {t('learning.recordingLocal')}
        </AppText>
      </Card>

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
