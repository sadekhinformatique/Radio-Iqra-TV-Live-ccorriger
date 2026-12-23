import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Share, View } from 'react-native';

import { useCatalog } from '@/api/CatalogProvider';
import { displayTitle } from '@/api/contracts';
import { resolveOnDemandUrl } from '@/api/tracks';
import { useAudio } from '@/audio/AudioProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { useDownloads } from '@/library/DownloadsProvider';
import { useFavorites } from '@/library/FavoritesProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import {
  AppText,
  Badge,
  Button,
  DetailHeader,
  Icon,
  IconButton,
  Screen,
  StateView,
} from '@/ui';
import { confirmAction } from '@/utils/confirm';
import { formatBytes } from '@/utils/format';

type DownloadErrorKind = 'download' | 'storage' | null;

/** 07 — Détail d'une émission : lecture, favori, partage, téléchargement hors ligne. */
export default function EmissionDetailScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ trackId?: string | string[] }>();
  const trackId = Array.isArray(params.trackId) ? (params.trackId[0] ?? '') : (params.trackId ?? '');
  const catalog = useCatalog();
  const favorites = useFavorites();
  const downloads = useDownloads();
  const audio = useAudio();
  const [downloadError, setDownloadError] = useState<DownloadErrorKind>(null);
  const [shareError, setShareError] = useState(false);

  const item = catalog.items.find((entry) => entry.track_id === trackId);

  if (!item) {
    if (catalog.status === 'loading') {
      return (
        <Screen header={<DetailHeader title={t('detail.title')} />} scroll={false} testID="screen-emission-detail">
          <StateView kind="loading" title={t('state.loadingTitle')} />
        </Screen>
      );
    }
    return (
      <Screen
        header={<DetailHeader title={t('detail.title')} />}
        scroll={false}
        contentContainerStyle={{ justifyContent: 'center' }}
        testID="screen-emission-detail"
      >
        <StateView
          kind="empty"
          icon="help_outline"
          title={t('detail.notFoundTitle')}
          message={t('detail.notFoundMessage')}
          actionLabel={t('detail.backToCatalog')}
          onAction={() => router.replace('/emissions')}
          testID="detail-not-found"
        />
      </Screen>
    );
  }

  const title = displayTitle(item.media);
  const artist = item.media.artist.trim();
  const album = item.media.album.trim();
  const genre = item.media.genre.trim();
  const remoteUrl = resolveOnDemandUrl(item);
  const local = downloads.downloads[trackId];
  const isOffline = catalog.status === 'offline';
  const isCurrent =
    audio.state.origin === 'on-demand' && audio.state.track?.trackId === trackId;
  const isPlaying = isCurrent && audio.isPlaying;
  const playUrl = local?.fileUri ?? remoteUrl;
  const playDisabled = playUrl === null || (isOffline && !local);
  const activeDownload = downloads.active?.trackId === trackId ? downloads.active : null;
  const otherDownloadActive =
    downloads.active !== null && downloads.active.trackId !== trackId;
  const favorite = favorites.isFavorite(trackId);

  const handlePlay = (): void => {
    if (isPlaying) {
      audio.pause();
      return;
    }
    if (isCurrent) {
      audio.resume();
      return;
    }
    if (playUrl === null) return;
    audio.playTrack({
      trackId,
      title,
      artist,
      url: playUrl,
      isLocal: Boolean(local),
    });
  };

  const handleDownload = async (): Promise<void> => {
    setDownloadError(null);
    if (remoteUrl === null) {
      setDownloadError('download');
      return;
    }
    const result = await downloads.download({ trackId, title, artist, url: remoteUrl });
    if (result === 'failed' || result === 'busy') setDownloadError('download');
    else if (result === 'storage-error') setDownloadError('storage');
    else setDownloadError(null);
  };

  const confirmDelete = (): void => {
    confirmAction({
      title: t('detail.deleteConfirmTitle'),
      message: t('detail.deleteConfirmMessage', { title }),
      confirmLabel: t('detail.deleteConfirmOk'),
      cancelLabel: t('common.cancel'),
      destructive: true,
      onConfirm: () => {
        void downloads.remove(trackId);
      },
    });
  };

  const handleShare = async (): Promise<void> => {
    setShareError(false);
    const message =
      remoteUrl !== null ? `${title} — ${t('app.name')}\n${remoteUrl}` : `${title} — ${t('app.name')}`;
    try {
      await Share.share({ message });
    } catch {
      setShareError(true);
    }
  };

  const downloadLabel = activeDownload
    ? activeDownload.progress === null
      ? t('detail.downloadingUnknown')
      : t('detail.downloadingKnown', { percent: Math.round(activeDownload.progress * 100) })
    : local
      ? t('detail.downloaded')
      : t('detail.download');

  return (
    <Screen
      header={<DetailHeader title={t('detail.title')} subtitle={title} testID="detail-header" />}
      testID="screen-emission-detail"
    >
      <View style={{ alignItems: 'center', gap: spacing.md }}>
        <View
          style={{
            width: 160,
            height: 160,
            borderRadius: radius.xl,
            backgroundColor: colors.primaryContainer,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="graphic_eq" size={64} color={colors.onPrimaryContainer} />
        </View>
        <View style={{ alignItems: 'center', gap: spacing.xs }}>
          <AppText variant="headlineLg" color={colors.onSurface} align="center" accessibilityRole="header">
            {title}
          </AppText>
          {artist.length > 0 ? (
            <AppText variant="bodyLg" color={colors.onSurfaceVariant} align="center">
              {artist}
            </AppText>
          ) : null}
          <View style={{ flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap', justifyContent: 'center' }}>
            {favorite ? <Badge label={t('catalog.favorite')} tone="gold" icon="favorite" /> : null}
            {local ? <Badge label={t('catalog.downloaded')} tone="neutral" icon="offline_pin" /> : null}
          </View>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Button
          label={
            isPlaying ? t('detail.pause') : isCurrent ? t('detail.resume') : t('detail.play')
          }
          onPress={handlePlay}
          icon={isPlaying ? 'pause' : 'play_arrow'}
          disabled={playDisabled}
          size="lg"
          style={{ flex: 1 }}
          testID="detail-play"
        />
        <IconButton
          icon={favorite ? 'favorite' : 'favorite_border'}
          onPress={() => {
            void favorites.toggleFavorite(trackId);
          }}
          accessibilityLabel={
            favorite ? t('detail.favoriteRemoveA11y') : t('detail.favoriteAddA11y')
          }
          accessibilityState={{ selected: favorite }}
          color={favorite ? colors.secondary : colors.onSurfaceVariant}
          backgroundColor={colors.surfaceContainer}
          borderColor={colors.outlineVariant}
          testID="detail-favorite"
        />
        <IconButton
          icon="share"
          onPress={() => {
            void handleShare();
          }}
          accessibilityLabel={t('detail.shareA11y')}
          color={colors.onSurfaceVariant}
          backgroundColor={colors.surfaceContainer}
          borderColor={colors.outlineVariant}
          testID="detail-share"
        />
      </View>

      {playDisabled && isOffline && !local ? (
        <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
          {t('detail.offlineNotDownloaded')}
        </AppText>
      ) : null}

      {shareError ? (
        <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
          {t('player.shareError')}
        </AppText>
      ) : null}

      <View
        style={{
          gap: spacing.xs,
          padding: spacing.md,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.outlineVariant,
          backgroundColor: colors.surfaceContainer,
        }}
      >
        {artist.length > 0 ? <MetaRow label={t('detail.artist')} value={artist} /> : null}
        {album.length > 0 ? <MetaRow label={t('detail.album')} value={album} /> : null}
        {genre.length > 0 ? <MetaRow label={t('detail.genre')} value={genre} /> : null}
        {local ? <MetaRow label={t('catalog.downloaded')} value={formatBytes(local.size)} /> : null}
        <AppText variant="bodySm" color={colors.onSurfaceVariant}>
          {t('detail.noDuration')}
        </AppText>
      </View>

      {Platform.OS === 'web' ? (
        <AppText variant="bodySm" color={colors.onSurfaceVariant}>
          {t('detail.downloadWebUnavailable')}
        </AppText>
      ) : (
        <View style={{ gap: spacing.sm }}>
          {activeDownload ? (
            <>
              <View
                style={{
                  height: 6,
                  borderRadius: radius.full,
                  backgroundColor: colors.surfaceContainerHigh,
                  overflow: 'hidden',
                }}
                accessibilityRole="progressbar"
                accessibilityLabel={t('detail.downloadProgressA11y')}
                accessibilityValue={
                  activeDownload.progress === null
                    ? undefined
                    : { min: 0, max: 100, now: Math.round(activeDownload.progress * 100) }
                }
              >
                <View
                  style={{
                    width: `${Math.round((activeDownload.progress ?? 0) * 100)}%`,
                    height: '100%',
                    backgroundColor: colors.secondary,
                  }}
                />
              </View>
              <AppText variant="bodySm" color={colors.onSurfaceVariant}>
                {downloadLabel}
              </AppText>
              <Button
                label={t('detail.cancelDownload')}
                onPress={downloads.cancel}
                variant="outline"
                icon="close"
                testID="detail-cancel-download"
              />
            </>
          ) : local ? (
            <Button
              label={t('detail.deleteDownload')}
              onPress={confirmDelete}
              variant="outline"
              icon="delete_outline"
              testID="detail-delete-download"
            />
          ) : (
            <Button
              label={downloadLabel}
              onPress={() => {
                void handleDownload();
              }}
              variant="secondary"
              icon="download"
              disabled={isOffline || otherDownloadActive}
              loading={otherDownloadActive}
              testID="detail-download"
            />
          )}
          {downloadError === 'download' ? (
            <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
              {t('detail.downloadError')}
            </AppText>
          ) : downloadError === 'storage' ? (
            <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
              {t('detail.storageError')}
            </AppText>
          ) : null}
          {downloads.lastError === 'storage' ? (
            <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
              {t('library.storageError')}
            </AppText>
          ) : null}
        </View>
      )}
    </Screen>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
      <AppText variant="bodySm" color={colors.onSurfaceVariant}>
        {label}
      </AppText>
      <AppText variant="bodySm" color={colors.onSurface} style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </AppText>
    </View>
  );
}
