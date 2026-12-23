import { router } from 'expo-router';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { useStation } from '@/api/StationProvider';
import { displayTitle } from '@/api/contracts';
import { useAudio } from '@/audio/AudioProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { StatusPill } from './StatusPill';

/**
 * Mini-lecteur global persistant (64 px) : état réel du lecteur unique,
 * ouverture du lecteur plein écran et action principale accessible.
 * Le badge « EN DIRECT » n'apparaît que si le direct est réellement en lecture.
 */
export function MiniPlayer() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const audio = useAudio();
  const { nowPlaying } = useStation();
  const { state, isLiveBadgeVisible } = audio;

  const onAirTitle = nowPlaying ? displayTitle(nowPlaying.now_playing.song) : '';

  let artIcon: IconName = 'graphic_eq';
  let title = t('mini.ready');
  switch (state.phase) {
    case 'connecting':
      artIcon = 'hourglass_top';
      title = t('mini.loading');
      break;
    case 'playing':
      if (state.origin === 'on-demand') {
        artIcon = 'library_music';
        title = state.track?.title ?? t('mini.ondemand');
      } else {
        artIcon = 'graphic_eq';
        title = onAirTitle || t('player.liveLabel');
      }
      break;
    case 'paused':
      artIcon = 'pause_circle';
      title = t('mini.paused');
      break;
    case 'ended':
      artIcon = 'pause_circle';
      title = t('mini.ended');
      break;
    case 'error':
      artIcon = 'error_outline';
      title = t('mini.error');
      break;
    case 'offline':
      artIcon = 'wifi_off';
      title = t('mini.offline');
      break;
    default:
      artIcon = 'graphic_eq';
      title = t('mini.ready');
  }

  const isConnecting = state.phase === 'connecting';
  const isPlaying = state.phase === 'playing';
  const actionIcon: IconName = isConnecting
    ? 'hourglass_top'
    : isPlaying
      ? 'pause'
      : state.phase === 'error' || state.phase === 'offline'
        ? 'refresh'
        : 'play_arrow';
  const actionLabel = isConnecting
    ? t('mini.loading')
    : isPlaying
      ? t('mini.pauseA11y')
      : state.phase === 'error' || state.phase === 'offline'
        ? t('mini.retryA11y')
        : state.phase === 'paused' || state.phase === 'ended'
          ? t('mini.playA11y')
          : t('home.playA11y');

  const handleAction = (): void => {
    if (isConnecting) return;
    if (isPlaying) {
      audio.pause();
    } else if (state.phase === 'paused' || state.phase === 'ended') {
      audio.resume();
    } else if (state.phase === 'error' || state.phase === 'offline') {
      audio.retry();
    } else {
      audio.playLive();
    }
  };

  const sourceLabel = state.origin === 'on-demand' ? t('mini.ondemand') : t('mini.station');

  return (
    <View
      style={{
        backgroundColor: colors.vertNuit,
        borderTopWidth: 1,
        borderTopColor: 'rgba(201, 164, 76, 0.4)',
      }}
      testID="mini-player"
    >
      <View
        style={{
          minHeight: layout.miniPlayerHeight,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
        }}
      >
        <Pressable
          onPress={() => router.push('/player')}
          accessibilityRole="button"
          accessibilityLabel={t('mini.openA11y')}
          accessibilityHint={title}
          style={({ pressed }) => ({
            flex: 1,
            minHeight: layout.touchMin,
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
            opacity: pressed ? 0.75 : 1,
          })}
          testID="mini-player-open"
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.sm,
              backgroundColor: colors.vertProfond,
              borderWidth: 1,
              borderColor: 'rgba(201, 164, 76, 0.4)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isConnecting ? (
              <ActivityIndicator size="small" color={colors.or} />
            ) : (
              <Icon name={artIcon} size={20} color={colors.or} />
            )}
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
              {isLiveBadgeVisible ? (
                <StatusPill label={t('mini.live')} tone="live" compact testID="mini-live-badge" />
              ) : null}
              <AppText variant="labelSm" color={colors.or} numberOfLines={1} style={{ flexShrink: 1 }}>
                {sourceLabel}
              </AppText>
            </View>
            <AppText
              variant="titleMd"
              color={colors.blanc}
              numberOfLines={1}
              accessibilityLiveRegion="polite"
              testID="mini-player-title"
            >
              {title}
            </AppText>
          </View>
          <Icon name="expand_less" size={20} color={colors.blancCasse} />
        </Pressable>

        <Pressable
          onPress={handleAction}
          disabled={isConnecting}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          accessibilityState={{ disabled: isConnecting, busy: isConnecting }}
          style={({ pressed }) => ({
            width: layout.touchMin,
            height: layout.touchMin,
            borderRadius: radius.full,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isConnecting ? colors.darkSurfaceContainerHigh : colors.or,
            opacity: isConnecting ? 0.6 : pressed ? 0.8 : 1,
          })}
          testID="mini-player-action"
        >
          {isConnecting ? (
            <ActivityIndicator size="small" color={colors.darkOnSurfaceVariant} />
          ) : (
            <Icon name={actionIcon} size={24} color={colors.onOr} />
          )}
        </Pressable>
      </View>
    </View>
  );
}
