import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { useCatalog } from '@/api/CatalogProvider';
import { displayTitle } from '@/api/contracts';
import { resolveOnDemandUrl } from '@/api/tracks';
import { useAudio } from '@/audio/AudioProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { useDownloads } from '@/library/DownloadsProvider';
import { useFavorites } from '@/library/FavoritesProvider';
import {
  addRecentSearch,
  loadRecentSearches,
  saveRecentSearches,
} from '@/storage/library';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';
import {
  AppText,
  DetailHeader,
  EmissionRow,
  Icon,
  IconButton,
  Screen,
  StateView,
  TextField,
} from '@/ui';
import { matchesSearch } from '@/utils/search';

/** 08 — Recherche locale dans le catalogue (accents, casse et arabe tolérés) + récents. */
export default function SearchScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const catalog = useCatalog();
  const favorites = useFavorites();
  const downloads = useDownloads();
  const audio = useAudio();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    void loadRecentSearches()
      .then((terms) => {
        if (!cancelled) setRecent(terms);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const persistRecent = (terms: string[]): void => {
    setRecent(terms);
    void saveRecentSearches(terms).catch(() => undefined);
  };

  const commitTerm = (term: string): void => {
    if (term.trim().length === 0) return;
    persistRecent(addRecentSearch(recent, term));
  };

  const results = useMemo(() => {
    if (query.trim().length === 0) return [];
    return catalog.items.filter((item) =>
      matchesSearch(
        [displayTitle(item.media), item.media.artist, item.media.album, item.media.genre],
        query,
      ),
    );
  }, [catalog.items, query]);

  const isSearching = query.trim().length > 0;
  const catalogUnavailable = catalog.items.length === 0 && catalog.status !== 'loading';

  const openDetail = (trackId: string): void => {
    commitTerm(query);
    router.push({ pathname: '/emissions/[trackId]', params: { trackId } });
  };

  const playItem = (trackId: string): void => {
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

  return (
    <Screen
      header={<DetailHeader title={t('search.title')} />}
      keyboardShouldPersistTaps="handled"
      testID="screen-search"
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs }}>
        <TextField
          label={t('search.title')}
          placeholder={t('search.placeholder')}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => commitTerm(query)}
          returnKeyType="search"
          autoCorrect={false}
          icon="search"
          containerStyle={{ flex: 1 }}
          testID="search-input"
        />
        {isSearching ? (
          <IconButton
            icon="close"
            onPress={() => setQuery('')}
            accessibilityLabel={t('search.clearA11y')}
            color={colors.onSurfaceVariant}
            testID="search-clear"
          />
        ) : null}
      </View>

      {catalogUnavailable ? (
        <StateView
          kind={catalog.status === 'offline' ? 'offline' : 'error'}
          title={t('search.notLoadedTitle')}
          message={t('search.notLoadedMessage')}
          actionLabel={catalog.status === 'offline' ? undefined : t('common.retry')}
          onAction={catalog.status === 'offline' ? undefined : catalog.refresh}
          testID="search-not-loaded"
        />
      ) : !isSearching ? (
        <View style={{ gap: spacing.md }}>
          {recent.length > 0 ? (
            <View style={{ gap: spacing.xs }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <AppText variant="titleMd" color={colors.onSurface}>
                  {t('search.recent')}
                </AppText>
                <Pressable
                  onPress={() => persistRecent([])}
                  accessibilityRole="button"
                  style={{ minHeight: layout.touchMin, justifyContent: 'center' }}
                >
                  <AppText variant="labelMd" color={colors.secondary}>
                    {t('search.clearRecent')}
                  </AppText>
                </Pressable>
              </View>
              {recent.map((term) => (
                <View
                  key={term}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}
                >
                  <Pressable
                    onPress={() => setQuery(term)}
                    accessibilityRole="button"
                    style={({ pressed }) => ({
                      flex: 1,
                      minHeight: layout.touchMin,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: spacing.sm,
                      borderRadius: radius.md,
                      paddingHorizontal: spacing.sm,
                      backgroundColor: pressed ? colors.surfaceContainerHigh : 'transparent',
                    })}
                  >
                    <Icon name="history" size={20} color={colors.onSurfaceVariant} />
                    <AppText variant="bodyMd" color={colors.onSurface} numberOfLines={1}>
                      {term}
                    </AppText>
                  </Pressable>
                  <IconButton
                    icon="close"
                    onPress={() => persistRecent(recent.filter((item) => item !== term))}
                    accessibilityLabel={t('search.removeRecentA11y', { term })}
                    color={colors.onSurfaceVariant}
                    iconSize={18}
                  />
                </View>
              ))}
            </View>
          ) : null}
          <StateView
            kind="info"
            icon="search"
            title={t('search.initialTitle')}
            message={t('search.initialMessage')}
            testID="search-initial"
          />
        </View>
      ) : results.length === 0 ? (
        <StateView
          kind="empty"
          icon="search"
          title={t('search.noResultsTitle')}
          message={t('search.noResultsMessage', { query: query.trim() })}
          testID="search-no-results"
        />
      ) : (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="labelMd" color={colors.secondary}>
            {results.length === 1
              ? t('search.resultsOne', { count: results.length })
              : t('search.resultsMany', { count: results.length })}
          </AppText>
          {catalog.status === 'offline' ? (
            <AppText variant="bodySm" color={colors.onSurfaceVariant}>
              {t('search.offlineNote')}
            </AppText>
          ) : null}
          {results.map((item) => {
            const local = downloads.downloads[item.track_id];
            const isCurrent =
              audio.state.origin === 'on-demand' && audio.state.track?.trackId === item.track_id;
            return (
              <EmissionRow
                key={item.track_id}
                testID={`search-item-${item.track_id}`}
                title={displayTitle(item.media)}
                artist={item.media.artist}
                isFavorite={favorites.isFavorite(item.track_id)}
                isDownloaded={Boolean(local)}
                isCurrent={isCurrent}
                isPlaying={audio.isPlaying}
                playDisabled={!local && catalog.status === 'offline'}
                onPress={() => openDetail(item.track_id)}
                onPlayPress={() => playItem(item.track_id)}
                onFavoritePress={() => {
                  void favorites.toggleFavorite(item.track_id);
                }}
              />
            );
          })}
        </View>
      )}
    </Screen>
  );
}
