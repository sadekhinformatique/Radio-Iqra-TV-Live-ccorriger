import { router } from 'expo-router';
import { View } from 'react-native';

import { useCatalog } from '@/api/CatalogProvider';
import { displayTitle, type OnDemandItem } from '@/api/contracts';
import { resolveOnDemandUrl } from '@/api/tracks';
import { useAudio } from '@/audio/AudioProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { useDownloads } from '@/library/DownloadsProvider';
import { useFavorites } from '@/library/FavoritesProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';
import {
  AppText,
  EmissionRow,
  IconButton,
  Screen,
  Skeleton,
  StateView,
  TabHeader,
} from '@/ui';
import { formatDateTime } from '@/utils/format';

/**
 * 06 — Catalogue des émissions on-demand : données réelles de l'API,
 * cache hors ligne, favoris, téléchargements et lecture dans le lecteur unique.
 */
export default function EmissionsScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const catalog = useCatalog();
  const favorites = useFavorites();
  const downloads = useDownloads();
  const audio = useAudio();

  const items = catalog.items;
  const isOffline = catalog.status === 'offline';

  const playItem = (item: OnDemandItem): void => {
    const local = downloads.downloads[item.track_id];
    const url = local?.fileUri ?? resolveOnDemandUrl(item);
    const isCurrent =
      audio.state.origin === 'on-demand' && audio.state.track?.trackId === item.track_id;
    if (isCurrent && audio.isPlaying) {
      audio.pause();
      return;
    }
    if (url === null) return;
    audio.playTrack({
      trackId: item.track_id,
      title: displayTitle(item.media),
      artist: item.media.artist,
      url,
      isLocal: Boolean(local),
    });
  };

  const openDetail = (trackId: string): void => {
    router.push({ pathname: '/emissions/[trackId]', params: { trackId } });
  };

  return (
    <Screen
      header={
        <TabHeader
          title={t('catalog.title')}
          trailing={
            <View style={{ flexDirection: 'row' }}>
              <IconButton
                icon="search"
                onPress={() => router.push('/emissions/recherche')}
                accessibilityLabel={t('catalog.searchA11y')}
                color={colors.blanc}
                testID="catalog-search"
              />
              <IconButton
                icon="favorite"
                onPress={() => router.push('/emissions/favoris')}
                accessibilityLabel={t('catalog.favoritesA11y')}
                color={colors.or}
                testID="catalog-favorites"
              />
            </View>
          }
        />
      }
      onRefresh={catalog.refresh}
      refreshing={catalog.status === 'loading' && items.length > 0}
      testID="screen-emissions"
    >
      <View style={{ gap: spacing.xs }}>
        <AppText variant="bodyMd" color={colors.onSurfaceVariant}>
          {t('catalog.subtitle')}
        </AppText>
        {items.length > 0 ? (
          <AppText variant="labelMd" color={colors.secondary}>
            {items.length === 1
              ? t('catalog.countOne', { count: items.length })
              : t('catalog.countMany', { count: items.length })}
          </AppText>
        ) : null}
      </View>

      {(catalog.status === 'stale' || isOffline) && catalog.updatedAt !== null ? (
        <AppText variant="bodySm" color={colors.secondary}>
          {t('catalog.cachedAt', { date: formatDateTime(catalog.updatedAt) })}
        </AppText>
      ) : null}

      {items.length === 0 && catalog.status === 'loading' ? (
        <View style={{ gap: spacing.sm }} accessibilityLiveRegion="polite">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} height={72} />
          ))}
        </View>
      ) : items.length === 0 && isOffline ? (
        <StateView
          kind="offline"
          title={t('catalog.offlineTitle')}
          message={t('catalog.offlineMessage')}
          testID="catalog-offline"
        />
      ) : items.length === 0 && catalog.status === 'error' ? (
        <StateView
          kind="error"
          title={t('catalog.errorTitle')}
          message={t('catalog.errorMessage')}
          actionLabel={t('common.retry')}
          onAction={catalog.refresh}
          testID="catalog-error"
        />
      ) : items.length === 0 ? (
        <StateView
          kind="empty"
          icon="library_music"
          title={t('catalog.emptyTitle')}
          message={t('catalog.emptyMessage')}
          testID="catalog-empty"
        />
      ) : (
        <View style={{ gap: spacing.sm }}>
          {items.map((item) => {
            const title = displayTitle(item.media);
            const local = downloads.downloads[item.track_id];
            const url = local?.fileUri ?? resolveOnDemandUrl(item);
            const isCurrent =
              audio.state.origin === 'on-demand' && audio.state.track?.trackId === item.track_id;
            return (
              <EmissionRow
                key={item.track_id}
                testID={`catalog-item-${item.track_id}`}
                title={title}
                artist={item.media.artist}
                isFavorite={favorites.isFavorite(item.track_id)}
                isDownloaded={Boolean(local)}
                isCurrent={isCurrent}
                isPlaying={audio.isPlaying}
                playDisabled={url === null || (isOffline && !local)}
                onPress={() => openDetail(item.track_id)}
                onPlayPress={() => playItem(item)}
                onFavoritePress={() => {
                  void favorites.toggleFavorite(item.track_id);
                }}
              />
            );
          })}
        </View>
      )}

      {favorites.storageError ? (
        <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
          {t('library.storageError')}
        </AppText>
      ) : null}
    </Screen>
  );
}
