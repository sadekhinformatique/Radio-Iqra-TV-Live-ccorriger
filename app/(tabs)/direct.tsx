import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useStation } from '@/api/StationProvider';
import { displayTitle } from '@/api/contracts';
import { useAudio } from '@/audio/AudioProvider';
import { toHomeStatus, type HomeStatus } from '@/audio/playerMachine';
import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';
import {
  AppText,
  Button,
  Card,
  Icon,
  IconButton,
  Motif,
  Screen,
  Skeleton,
  StatusPill,
  TabHeader,
  type IconName,
} from '@/ui';
import { formatClock } from '@/utils/format';

const CONNECTION_ICONS: Record<HomeStatus, IconName> = {
  ready: 'podcasts',
  connecting: 'sync',
  playing: 'wifi',
  paused: 'pause_circle',
  error: 'error_outline',
  offline: 'wifi_off',
};

/**
 * 03 — Accueil Direct : carte de commande du direct (6 états réels),
 * métadonnées de l'antenne issues de l'API, accès rapides.
 * « EN DIRECT » n'apparaît que pendant la lecture réelle du flux direct.
 */
export default function DirectScreen() {
  const { colors, scheme, setPreference } = useTheme();
  const { t } = useI18n();
  const audio = useAudio();
  const { state } = audio;
  const homeStatus = toHomeStatus(state);

  const heroLabel =
    homeStatus === 'playing'
      ? t('home.pauseA11y')
      : homeStatus === 'connecting'
        ? t('common.cancel')
        : homeStatus === 'error'
          ? t('player.retryA11y')
          : homeStatus === 'paused'
            ? t('player.resumeA11y')
            : homeStatus === 'offline'
              ? t('home.status.offline')
              : t('home.playA11y');

  const handleHeroPress = (): void => {
    if (homeStatus === 'offline') return;
    if (state.origin === 'live') {
      audio.toggle();
      return;
    }
    // Une émission on-demand en cours est remplacée par le direct (lecteur unique).
    audio.playLive();
  };

  const heroIcon: IconName =
    homeStatus === 'connecting'
      ? 'hourglass_top'
      : homeStatus === 'playing'
        ? 'pause'
        : homeStatus === 'error'
          ? 'refresh'
          : homeStatus === 'offline'
            ? 'wifi_off'
            : 'play_arrow';

  const heroBackground =
    homeStatus === 'error'
      ? colors.error
      : homeStatus === 'connecting' || homeStatus === 'offline'
        ? colors.darkSurfaceContainerHigh
        : colors.or;
  const heroForeground =
    homeStatus === 'error'
      ? colors.onError
      : homeStatus === 'connecting' || homeStatus === 'offline'
        ? colors.or
        : colors.onOr;

  return (
    <Screen
      header={
        <TabHeader
          brand
          trailing={
            <IconButton
              icon={scheme === 'dark' ? 'light_mode' : 'dark_mode'}
              accessibilityLabel={t('home.themeToggleA11y')}
              onPress={() => {
                void setPreference(scheme === 'dark' ? 'light' : 'dark');
              }}
              color={colors.or}
              testID="home-theme-toggle"
            />
          }
          testID="home-header"
        />
      }
      testID="screen-direct"
    >
      {/* Carte principale du direct */}
      <View
        testID="home-hero"
        style={{
          backgroundColor: colors.vertProfond,
          borderRadius: radius.xl,
          borderWidth: 1,
          borderColor: 'rgba(201, 164, 76, 0.4)',
          padding: spacing.xl,
          gap: spacing.lg,
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <Motif
          size={340}
          color={colors.or}
          opacity={0.15}
          style={{ position: 'absolute', top: -10, alignSelf: 'center' }}
        />

        <View
          style={{
            width: '100%',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: spacing.sm,
          }}
        >
          <StatusPill
            label={t(`home.status.${homeStatus}`)}
            tone={homeStatus === 'playing' ? 'live' : homeStatus === 'error' ? 'error' : 'standby'}
            testID="home-status-pill"
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            <Icon name={CONNECTION_ICONS[homeStatus]} size={16} color={colors.or} />
            <AppText variant="labelSm" color={colors.blancCasse} numberOfLines={1}>
              {t(`home.connection.${homeStatus}`)}
            </AppText>
          </View>
        </View>

        <View style={{ alignItems: 'center', gap: spacing.xs }}>
          <AppText variant="displayLgMobile" color={colors.blanc} align="center">
            {t('app.name')}
          </AppText>
          <AppText variant="bodyMd" color={colors.or} align="center">
            {t('app.slogan')}
          </AppText>
        </View>

        <View style={{ alignItems: 'center', gap: spacing.sm }}>
          <Pressable
            onPress={handleHeroPress}
            disabled={homeStatus === 'offline'}
            accessibilityRole="button"
            accessibilityLabel={heroLabel}
            accessibilityState={{
              disabled: homeStatus === 'offline',
              busy: homeStatus === 'connecting',
            }}
            style={({ pressed }) => ({
              width: layout.playButtonSize,
              height: layout.playButtonSize,
              borderRadius: radius.full,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: heroBackground,
              borderWidth: homeStatus === 'connecting' || homeStatus === 'offline' ? 1 : 0,
              borderColor: colors.or,
              opacity: homeStatus === 'offline' ? 0.75 : pressed ? 0.85 : 1,
            })}
            testID="home-play-button"
          >
            <Icon name={heroIcon} size={40} color={heroForeground} />
          </Pressable>
          <AppText variant="labelMd" color={colors.blancCasse} align="center">
            {t(`home.hint.${homeStatus}`)}
          </AppText>
          {homeStatus === 'playing' && state.stream === 'mp3' ? (
            <AppText variant="labelSm" color={colors.or} align="center">
              {t('home.fallbackNotice')}
            </AppText>
          ) : null}
        </View>
      </View>

      <OnAirSection />

      {/* Accès rapides */}
      <View style={{ gap: spacing.sm }}>
        <AppText variant="headlineMd" color={colors.primary}>
          {t('home.quickAccess')}
        </AppText>
        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'stretch' }}>
          <Card
            onPress={() => router.push('/emissions')}
            accessibilityLabel={`${t('home.quickEmissions')} — ${t('home.quickEmissionsDesc')}`}
            style={{ flex: 1, gap: spacing.sm }}
            testID="home-quick-emissions"
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: radius.md,
                backgroundColor: colors.primaryContainer,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="library_music" size={22} color={colors.onPrimaryContainer} />
            </View>
            <AppText variant="titleMd" color={colors.onSurface}>
              {t('home.quickEmissions')}
            </AppText>
            <AppText variant="bodySm" color={colors.onSurfaceVariant}>
              {t('home.quickEmissionsDesc')}
            </AppText>
          </Card>
          <Card
            onPress={() => router.push('/priere')}
            accessibilityLabel={`${t('home.quickPriere')} — ${t('home.quickPriereDesc')}`}
            style={{ flex: 1, gap: spacing.sm }}
            testID="home-quick-priere"
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: radius.md,
                backgroundColor: colors.secondaryContainer,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="mosque" size={22} color={colors.onSecondaryContainer} />
            </View>
            <AppText variant="titleMd" color={colors.onSurface}>
              {t('home.quickPriere')}
            </AppText>
            <AppText variant="bodySm" color={colors.onSurfaceVariant}>
              {t('home.quickPriereDesc')}
            </AppText>
          </Card>
        </View>
      </View>
    </Screen>
  );
}

/** Section « À l'antenne » : uniquement des données réelles de l'API (ou cache), jamais de démo. */
function OnAirSection() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { nowPlaying, nowPlayingStatus, nowPlayingUpdatedAt, refreshNowPlaying } = useStation();
  const song = nowPlaying?.now_playing.song;
  const title = song ? displayTitle(song) : '';
  const artist = song?.artist.trim() ?? '';
  const isCached = nowPlayingStatus === 'stale' || nowPlayingStatus === 'offline';

  return (
    <View style={{ gap: spacing.sm }} testID="home-onair">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText variant="headlineMd" color={colors.primary}>
          {t('home.onAir')}
        </AppText>
        <Pressable
          onPress={() => router.push('/player')}
          accessibilityRole="button"
          accessibilityLabel={t('home.fullScreen')}
          style={({ pressed }) => ({
            minHeight: layout.touchMin,
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.xs,
            opacity: pressed ? 0.7 : 1,
          })}
          testID="home-open-player"
        >
          <AppText variant="labelMd" color={colors.secondary}>
            {t('home.fullScreen')}
          </AppText>
          <Icon name="open_in_full" size={18} color={colors.secondary} />
        </Pressable>
      </View>

      <Card style={{ gap: spacing.md }} testID="home-onair-card">
        {nowPlaying === null && nowPlayingStatus === 'loading' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: radius.md,
                backgroundColor: colors.surfaceContainerHigh,
              }}
            />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <Skeleton width="70%" height={14} />
              <Skeleton width="45%" height={12} />
            </View>
          </View>
        ) : nowPlaying === null && nowPlayingStatus === 'offline' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Icon name="wifi_off" size={28} color={colors.secondary} />
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="titleMd" color={colors.onSurface}>
                {t('state.offlineTitle')}
              </AppText>
              <AppText variant="bodySm" color={colors.onSurfaceVariant}>
                {t('home.onAirError')}
              </AppText>
            </View>
          </View>
        ) : nowPlaying === null ? (
          <View style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Icon name="error_outline" size={28} color={colors.error} />
              <AppText variant="bodyMd" color={colors.onSurfaceVariant} style={{ flex: 1 }}>
                {t('home.onAirError')}
              </AppText>
            </View>
            <Button label={t('common.retry')} onPress={refreshNowPlaying} variant="outline" icon="refresh" testID="home-onair-retry" />
          </View>
        ) : title.length === 0 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Icon name="info" size={28} color={colors.onSurfaceVariant} />
            <AppText variant="bodyMd" color={colors.onSurfaceVariant} style={{ flex: 1 }}>
              {t('home.onAirEmpty')}
            </AppText>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: radius.md,
                backgroundColor: colors.primaryContainer,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="graphic_eq" size={24} color={colors.onPrimaryContainer} />
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <AppText
                variant="labelSm"
                color={colors.secondary}
                style={{ textTransform: 'uppercase' }}
              >
                {nowPlaying.live.is_live ? t('home.onAirLive') : t('home.onAirNotLive')}
              </AppText>
              <AppText variant="titleMd" color={colors.onSurface} numberOfLines={2} testID="home-onair-title">
                {title}
              </AppText>
              <AppText variant="bodySm" color={colors.onSurfaceVariant} numberOfLines={1}>
                {artist.length > 0 ? artist : t('app.name')}
              </AppText>
            </View>
          </View>
        )}

        {isCached && nowPlayingUpdatedAt !== null ? (
          <AppText variant="bodySm" color={colors.secondary}>
            {t('home.onAirOffline', { time: formatClock(nowPlayingUpdatedAt) })}
          </AppText>
        ) : null}
      </Card>
    </View>
  );
}
