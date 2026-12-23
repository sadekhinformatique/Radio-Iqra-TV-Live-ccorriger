import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it } from '@jest/globals';

import {
  addRecentSearch,
  DOWNLOADS_STORAGE_KEY,
  FAVORITES_STORAGE_KEY,
  loadDownloadsIndex,
  loadFavorites,
  loadRecentSearches,
  MAX_RECENT_SEARCHES,
  parseDownloadsIndex,
  parseFavorites,
  parseRecentSearches,
  pruneDownloadsIndex,
  saveDownloadsIndex,
  saveFavorites,
  saveRecentSearches,
  type DownloadsIndex,
} from '@/storage/library';

describe('stockage de la bibliothèque locale', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('relit des favoris valides, dédupliqués et bornés', async () => {
    expect(parseFavorites(null)).toEqual([]);
    expect(parseFavorites('{corrompu')).toEqual([]);
    expect(parseFavorites('["a","b"]')).toEqual(['a', 'b']);
    expect(parseFavorites('["a","a","b",""]')).toEqual(['a', 'b']);
    expect(parseFavorites('{"a":1}')).toEqual([]);

    await saveFavorites(['42', '7', '42']);
    expect(await loadFavorites()).toEqual(['42', '7']);
    expect(await AsyncStorage.getItem(FAVORITES_STORAGE_KEY)).toBe('["42","7"]');
  });

  it('gère les recherches récentes : doublons, ordre et limite', async () => {
    expect(parseRecentSearches('["coran","tafsir"]')).toEqual(['coran', 'tafsir']);
    expect(parseRecentSearches('pas du json')).toEqual([]);
    expect(addRecentSearch(['a', 'b'], 'b')).toEqual(['b', 'a']);
    expect(addRecentSearch(['a'], '  ')).toEqual(['a']);

    let terms: string[] = [];
    for (let index = 0; index < MAX_RECENT_SEARCHES + 3; index += 1) {
      terms = addRecentSearch(terms, `terme-${index}`);
    }
    expect(terms).toHaveLength(MAX_RECENT_SEARCHES);
    expect(terms[0]).toBe(`terme-${MAX_RECENT_SEARCHES + 2}`);
    await saveRecentSearches(terms);
    expect(await loadRecentSearches()).toEqual(terms);
  });

  it('valide l’index des téléchargements et ignore les entrées corrompues', async () => {
    const index: DownloadsIndex = {
      '42': {
        trackId: '42',
        title: 'Leçon',
        artist: 'Cheikh',
        fileUri: 'file:///documents/emissions/42.mp3',
        size: 4096,
        downloadedAt: 1,
      },
    };
    expect(parseDownloadsIndex(null)).toEqual({});
    expect(parseDownloadsIndex('[]')).toEqual({});
    expect(parseDownloadsIndex(JSON.stringify({ '42': { trackId: '42' } }))).toEqual({});
    expect(parseDownloadsIndex(JSON.stringify(index))).toEqual(index);

    await saveDownloadsIndex(index);
    expect(await loadDownloadsIndex()).toEqual(index);
    expect(await AsyncStorage.getItem(DOWNLOADS_STORAGE_KEY)).toContain('42.mp3');
  });

  it('réconcilie l’index avec les fichiers réellement présents', () => {
    const index: DownloadsIndex = {
      a: { trackId: 'a', title: 'A', artist: '', fileUri: 'file:///a.mp3', size: 1, downloadedAt: 1 },
      b: { trackId: 'b', title: 'B', artist: '', fileUri: 'file:///b.mp3', size: 2, downloadedAt: 2 },
    };
    const pruned = pruneDownloadsIndex(index, (uri) => uri.endsWith('b.mp3'));
    expect(Object.keys(pruned)).toEqual(['b']);
  });
});
