import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Share, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStation } from '@/api/StationProvider';
import { displayTitle } from '@/api/contracts';
import { useAudio } from '@/audio/AudioProvider';
import { toPlayerBadge, type PlayerBadge } from '@/audio/playerMachine';
import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';
import {
  AppText,
  Icon,
  IconButton,
  Motif,
  StatusPill,
  VolumeControl,
  type IconName,
  type StatusPillTone,
} from '@/ui';
import { activeStation } from '../config/stations';

function badgeLabel(badge: PlayerBadge, t: ReturnType<typeof useI18n>['t']): string {
  switch (badge) {
    case 'live':
      return t('player.liveLabel');
    case 'ondemand':
      return t('player.ondemandLabel');
    case 'connecting':
      return t('home.status.connecting');
    case 'paused':
      return t('home.status.paused');
    case 'error':
      return t('home.status.error');
    case 'offline':
      return t('home.status.offline');
    default:
      return t('home.status.ready');
  }
}

function badgeTone(badge: PlayerBadge): StatusPillTone {
  if (badge === 'live') return 'live';
  if (badge === 'ondemand') return 'gold';
  if (badge === 'error') return 'error';
  return 'standby';
}

/**
 * 04 — Lecteur plein écran (tous les états réels) : direct ou émission,
 * connexion, pause, erreur, hors ligne, volume et informations de source.
 */
export default function PlayerScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const audio = useAudio();
  const { state } = audio;
  const { nowPlaying } = useStation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [infoOpen, setInfoOpen] = useState(false);
  const [shareError, setShareError] = useState(false);

  const badge = toPlayerBadge(state);
  const hasSource = state.origin !== null;
  const isCompactArt = state.phase === 'error' || state.phase === 'offline';
  const artworkSize = isCompactArt ? 96 : Math.min(240, Math.round(width * 0.62));

  const close = (): void => {
    if (router.canGoBack()) router.back();
    else router.replace('/direct');
  };

  const handleShare = async (): Promise<void> => {
    try {
      await Share.share({ message: t('player.shareMessage') });
      setShareError(false);
    } catch {
      setShareError(true);
    }
  };

  const onAirTitle = nowPlaying ? displayTitle(nowPlaying.now_playing.song) : '';
  const onAirArtist = nowPlaying?.now_playing.song.artist.trim() ?? '';

  let tag = t('home.status.ready');
  let title = t('player.idleTitle');
  let subtitle = t('player.idleSubtitle');
  switch (state.phase) {
    case 'offline':
      tag = t('home.status.offline');
      title = t('player.offlineTitle');
      subtitle = t('player.offlineMessage');
      break;
    case 'error':
      tag = t('home.status.error');
      title = t('player.errorTitle');
      subtitle = t('home.streamError');
      break;
    case 'connecting':
      tag = state.origin === 'on-demand' ? t('player.ondemandLabel') : t('player.liveLabel');
      title = t('player.connecting');
      subtitle = activeStation.name;
      break;
    case 'playing':
      if (state.origin === 'on-demand') {
        tag = t('player.ondemandLabel');
        title = state.track?.title ?? t('player.title');
        subtitle = t('player.ondemandSubtitle');
      } else {
        tag = t('player.liveLabel');
        title = onAirTitle || activeStation.name;
        subtitle = onAirArtist || t('player.liveSubtitle');
      }
      break;
    case 'paused':
      tag = t('home.status.paused');
      title = state.origin === 'on-demand' ? (state.track?.title ?? t('mini.paused')) : t('mini.paused');
      subtitle = state.origin === 'on-demand' ? t('player.ondemandSubtitle') : t('player.liveSubtitle');
      break;
    case 'ended':
      tag = t('home.status.paused');
      title = t('player.finishedTitle');
      subtitle = t('player.finishedSubtitle');
      break;
    default:
      break;
  }

  const artIcon: IconName =
    state.phase === 'error'
      ? 'error_outline'
      : state.phase === 'offline'
        ? 'wifi_off'
        : state.phase === 'paused' || state.phase === 'ended'
          ? 'pause_circle'
          : state.origin === 'on-demand'
            ? 'library_music'
            : state.phase === 'idle'
              ? 'radio'
              : 'graphic_eq';

  const mainIcon: IconName =
    state.phase === 'playing'
      ? 'pause'
      : state.phase === 'connecting'
        ? 'hourglass_top'
        : state.phase === 'error' || state.phase === 'offline'
          ? 'refresh'
          : 'play_arrow';
  const mainLabel =
    state.phase === 'playing'
      ? t('player.pauseA11y')
      : state.phase === 'connecting'
        ? t('common.cancel')
        : state.phase === 'error' || state.phase === 'offline'
          ? t('player.retryA11y')
          : state.phase === 'paused' || state.phase === 'ended'
            ? t('player.resumeA11y')
            : t('player.playA11y');

  const mainBackground =
    state.phase === 'error'
      ? colors.error
      : state.phase === 'offline'
        ? colors.darkSurfaceContainerHigh
        : colors.or;
  const mainForeground =
    state.phase === 'error' ? colors.onError : state.phase === 'offline' ? colors.or : colors.onOr;

  return (
    <View style={{ flex: 1, backgroundColor: colors.vertNuit }} testID="screen-player">
      <StatusBar style="light" />

      <View style={{ paddingTop: insets.top, paddingHorizontal: layout.pageMargin }}>
        <View
          style={{
            height: layout.headerHeight,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: spacing.sm,
          }}
        >
          <IconButton
            icon="expand_more"
            onPress={close}
            accessibilityLabel={t('player.closeA11y')}
            backgroundColor={colors.darkSurfaceContainer}
            color={colors.blanc}
            testID="player-close"
          />
          <View style={{ alignItems: 'center', gap: 2, flexShrink: 1 }}>
            <AppText
              variant="labelSm"
              color={colors.or}
              style={{ textTransform: 'uppercase', letterSpacing: 1 }}
              numberOfLines={1}
            >
              {t('app.name')}
            </AppText>
            <StatusPill label={badgeLabel(badge, t)} tone={badgeTone(badge)} testID="player-badge" />
          </View>
          <View
            style={{ width: layout.touchMin, height: layout.touchMin }}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.xl,
          paddingHorizontal: layout.pageMargin,
          paddingVertical: spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            width: artworkSize,
            height: artworkSize,
            borderRadius: radius.full,
            backgroundColor:
              state.phase === 'error' ? colors.errorContainer : isCompactArt ? colors.darkSurfaceContainer : colors.vertProfond,
            borderWidth: 1,
            borderColor:
              state.phase === 'error'
                ? colors.errorContainer
                : isCompactArt
                  ? colors.darkOutlineVariant
                  : 'rgba(201, 164, 76, 0.4)',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
          testID="player-artwork"
        >
          {!isCompactArt ? (
            <Motif
              size={artworkSize * 0.88}
              color={colors.or}
              opacity={0.35}
              style={{ position: 'absolute' }}
            />
          ) : null}
          {state.phase === 'connecting' ? (
            <Icon name="hourglass_top" size={52} color={colors.or} />
          ) : (
            <Icon
              name={artIcon}
              size={isCompactArt ? 44 : 52}
              color={state.phase === 'error' ? colors.onErrorContainer : colors.or}
            />
          )}
        </View>

        <View style={{ alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md }}>
          <AppText
            variant="labelSm"
            color={colors.or}
            align="center"
            style={{ textTransform: 'uppercase' }}
          >
            {tag}
          </AppText>
          <AppText
            variant="headlineLg"
            color={colors.blanc}
            align="center"
            accessibilityRole="header"
            testID="player-title"
          >
            {title}
          </AppText>
          <AppText variant="bodyMd" color={colors.darkOnSurfaceVariant} align="center">
            {subtitle}
          </AppText>
        </View>
      </ScrollView>

      <View
        style={{
          paddingHorizontal: layout.pageMargin,
          paddingBottom: insets.bottom + spacing.lg,
          gap: spacing.md,
        }}
      >
        {infoOpen && hasSource ? (
          <View
            style={{
              gap: spacing.xs,
              padding: spacing.md,
              borderRadius: radius.md,
              backgroundColor: colors.darkSurfaceContainer,
              borderWidth: 1,
              borderColor: colors.darkOutlineVariant,
            }}
            accessibilityLiveRegion="polite"
            testID="player-info-panel"
          >
            <AppText variant="titleMd" color={colors.blanc}>
              {t('player.infoTitle')}
            </AppText>
            <InfoRow label={t('player.infoStation')} value={activeStation.name} />
            <InfoRow
              label={t('player.infoSource')}
              value={
                state.origin === 'live'
                  ? t('player.liveSource')
                  : state.track?.isLocal
                    ? t('player.localSource')
                    : t('player.remoteSource')
              }
            />
            <InfoRow
              label={t('player.infoOrigin')}
              value={
                state.origin === 'live' ? t('player.infoOriginLive') : t('player.infoOriginOnDemand')
              }
            />
          </View>
        ) : null}

        {shareError ? (
          <AppText variant="bodySm" color={colors.error} align="center" accessibilityRole="alert">
            {t('player.shareError')}
          </AppText>
        ) : null}

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.xl,
          }}
        >
          <IconButton
            icon="share"
            onPress={() => {
              void handleShare();
            }}
            accessibilityLabel={t('player.shareA11y')}
            backgroundColor={colors.darkSurfaceContainer}
            color={colors.blancCasse}
            testID="player-share"
          />

          <View style={{ alignItems: 'center', gap: spacing.xs }}>
            <View
              style={{
                width: layout.playButtonSize,
                height: layout.playButtonSize,
                borderRadius: radius.full,
                backgroundColor: mainBackground,
                borderWidth: state.phase === 'offline' || state.phase === 'connecting' ? 1 : 0,
                borderColor: colors.or,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconButton
                icon={mainIcon}
                onPress={audio.toggle}
                accessibilityLabel={mainLabel}
                accessibilityState={{
                  busy: state.phase === 'connecting',
                }}
                size={layout.playButtonSize}
                iconSize={40}
                color={mainForeground}
                testID="player-main-action"
              />
            </View>
          </View>

          {hasSource ? (
            <IconButton
              icon="info"
              onPress={() => setInfoOpen((open) => !open)}
              accessibilityLabel={t('player.infoA11y')}
              accessibilityState={{ expanded: infoOpen }}
              backgroundColor={colors.darkSurfaceContainer}
              color={infoOpen ? colors.or : colors.blancCasse}
              testID="player-info"
            />
          ) : (
            <View
              style={{ width: layout.touchMin, height: layout.touchMin }}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
          )}
        </View>

        <VolumeControl
          value={audio.volume}
          onChange={audio.setVolume}
          testID="player-volume"
        />
      </View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
      <AppText variant="bodySm" color={colors.darkOnSurfaceVariant}>
        {label}
      </AppText>
      <AppText variant="bodySm" color={colors.blanc} style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </AppText>
    </View>
  );
}
