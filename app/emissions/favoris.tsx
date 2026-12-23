import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { useCatalog } from '@/api/CatalogProvider';
import { displayTitle } from '@/api/contracts';
import { resolveOnDemandUrl } from '@/api/tracks';
import { useAudio } from '@/audio/AudioProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { useDownloads } from '@/library/DownloadsProvider';
import { useFavorites } from '@/library/FavoritesProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';
import {
  AppText,
  DetailHeader,
  EmissionRow,
  Icon,
  IconButton,
  Screen,
  SegmentedControl,
  StateView,
} from '@/ui';
import { confirmAction } from '@/utils/confirm';
import { formatBytes } from '@/utils/format';

type LibraryTab = 'favorites' | 'offline';

/** 09 — Favoris et émissions hors ligne (téléchargements réels sur l'appareil). */
export default function LibraryScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const catalog = useCatalog();
  const favorites = useFavorites();
  const downloads = useDownloads();
  const audio = useAudio();
  const [tab, setTab] = useState<LibraryTab>('favorites');

  const favoriteItems = catalog.items.filter((item) => favorites.isFavorite(item.track_id));
  const offlineEntries = Object.values(downloads.downloads).sort(
    (a, b) => b.downloadedAt - a.downloadedAt,
  );

  const playFavorite = (trackId: string): void => {
    const item = catalog.items.find((entry) => entry.track_id === trackId);
    if (!item) return;
    const local = downloads.downloads[trackId];
    const url = local?.fileUri ?? resolveOnDemandUrl(item);
    const isCurrent =
      audio.state.origin === 'on-demand' && audio.state.track?.trackId === trackId;
    if (isCurrent && audio.isPlaying) {
      audio.pause();
      return;
    }
    if (url === null) return;
    audio.playTrack({
      trackId,
      title: displayTitle(item.media),
      artist: item.media.artist,
      url,
      isLocal: Boolean(local),
    });
  };

  const playOffline = (trackId: string): void => {
    const entry = downloads.downloads[trackId];
    if (!entry) return;
    const isCurrent =
      audio.state.origin === 'on-demand' && audio.state.track?.trackId === trackId;
    if (isCurrent && audio.isPlaying) {
      audio.pause();
      return;
    }
    audio.playTrack({
      trackId,
      title: entry.title,
      artist: entry.artist,
      url: entry.fileUri,
      isLocal: true,
    });
  };

  const confirmDelete = (trackId: string, title: string): void => {
    confirmAction({
      title: t('library.deleteConfirmTitle'),
      message: t('library.deleteConfirmMessage', { title }),
      confirmLabel: t('common.delete'),
      cancelLabel: t('common.cancel'),
      destructive: true,
      onConfirm: () => {
        void downloads.remove(trackId);
      },
    });
  };

  const favoritesUnavailable =
    favorites.favoriteIds.length > 0 &&
    favoriteItems.length === 0 &&
    catalog.items.length === 0 &&
    catalog.status !== 'loading';

  return (
    <Screen header={<DetailHeader title={t('library.title')} />} testID="screen-library">
      <SegmentedControl<LibraryTab>
        value={tab}
        onChange={setTab}
        accessibilityLabel={t('library.title')}
        options={[
          { value: 'favorites', label: t('library.favorites'), icon: 'favorite' },
          { value: 'offline', label: t('library.offline'), icon: 'offline_pin' },
        ]}
        testID="library-tabs"
      />

      {tab === 'favorites' ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="labelMd" color={colors.secondary}>
            {t('library.favoritesCount', { count: favorites.favoriteIds.length })}
          </AppText>
          {favoritesUnavailable ? (
            catalog.status === 'offline' ? (
              <StateView
                kind="offline"
                title={t('catalog.offlineTitle')}
                message={t('catalog.offlineMessage')}
              />
            ) : (
              <StateView
                kind="error"
                title={t('catalog.errorTitle')}
                message={t('catalog.errorMessage')}
                actionLabel={t('common.retry')}
                onAction={catalog.refresh}
              />
            )
          ) : favoriteItems.length === 0 ? (
            <StateView
              kind="empty"
              icon="favorite_border"
              title={t('library.noFavoritesTitle')}
              message={t('library.noFavoritesMessage')}
              testID="library-empty-favorites"
            />
          ) : (
            favoriteItems.map((item) => {
              const local = downloads.downloads[item.track_id];
              const isCurrent =
                audio.state.origin === 'on-demand' &&
                audio.state.track?.trackId === item.track_id;
              return (
                <EmissionRow
                  key={item.track_id}
                  testID={`library-favorite-${item.track_id}`}
                  title={displayTitle(item.media)}
                  artist={item.media.artist}
                  isFavorite
                  isDownloaded={Boolean(local)}
                  isCurrent={isCurrent}
                  isPlaying={audio.isPlaying}
                  playDisabled={!local && catalog.status === 'offline'}
                  onPress={() =>
                    router.push({
                      pathname: '/emissions/[trackId]',
                      params: { trackId: item.track_id },
                    })
                  }
                  onPlayPress={() => playFavorite(item.track_id)}
                  onFavoritePress={() => {
                    void favorites.toggleFavorite(item.track_id);
                  }}
                />
              );
            })
          )}
        </View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="labelMd" color={colors.secondary}>
            {t('library.offlineCount', { count: offlineEntries.length })} ·{' '}
            {t('library.spaceUsed', { size: formatBytes(downloads.totalSize) })}
          </AppText>
          {Platform.OS === 'web' ? (
            <AppText variant="bodySm" color={colors.onSurfaceVariant}>
              {t('detail.downloadWebUnavailable')}
            </AppText>
          ) : null}
          {offlineEntries.length === 0 ? (
            <StateView
              kind="empty"
              icon="download_for_offline"
              title={t('library.noOfflineTitle')}
              message={t('library.noOfflineMessage')}
              testID="library-empty-offline"
            />
          ) : (
            offlineEntries.map((entry) => {
              const isCurrent =
                audio.state.origin === 'on-demand' &&
                audio.state.track?.trackId === entry.trackId;
              const isPlaying = isCurrent && audio.isPlaying;
              return (
                <View
                  key={entry.trackId}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.xs,
                    padding: spacing.sm,
                    borderRadius: radius.lg,
                    borderWidth: 1,
                    borderColor: colors.outlineVariant,
                    backgroundColor: colors.surfaceContainer,
                  }}
                  testID={`library-offline-${entry.trackId}`}
                >
                  <Pressable
                    onPress={() => playOffline(entry.trackId)}
                    accessibilityRole="button"
                    accessibilityLabel={t('library.playA11y', { title: entry.title })}
                    style={({ pressed }) => ({
                      flex: 1,
                      minHeight: layout.touchMin,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: spacing.md,
                      opacity: pressed ? 0.75 : 1,
                    })}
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
                      <Icon name="offline_pin" size={22} color={colors.onSecondaryContainer} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      <AppText variant="titleMd" color={colors.onSurface} numberOfLines={1}>
                        {entry.title}
                      </AppText>
                      <AppText variant="bodySm" color={colors.onSurfaceVariant} numberOfLines={1}>
                        {(entry.artist.length > 0 ? entry.artist : t('app.name')) +
                          ' · ' +
                          formatBytes(entry.size)}
                      </AppText>
                    </View>
                  </Pressable>
                  <IconButton
                    icon={isPlaying ? 'pause' : 'play_arrow'}
                    onPress={() => playOffline(entry.trackId)}
                    accessibilityLabel={
                      isPlaying
                        ? t('catalog.pauseA11y', { title: entry.title })
                        : t('library.playA11y', { title: entry.title })
                    }
                    color={colors.primary}
                  />
                  <IconButton
                    icon="delete_outline"
                    onPress={() => confirmDelete(entry.trackId, entry.title)}
                    accessibilityLabel={t('library.deleteDownloadA11y', { title: entry.title })}
                    color={colors.error}
                  />
                </View>
              );
            })
          )}
        </View>
      )}

      {favorites.storageError || downloads.lastError === 'storage' ? (
        <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
          {t('library.storageError')}
        </AppText>
      ) : null}
    </Screen>
  );
}
