import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { FavoritesProvider, useFavorites } from '@/library/FavoritesProvider';
import { FAVORITES_STORAGE_KEY } from '@/storage/library';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('FavoritesProvider', () => {
  it('hydrate, ajoute et retire un favori en le persistant', async () => {
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, '["7"]');
    const { result } = await renderHook(() => useFavorites(), { wrapper: FavoritesProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.favoriteIds).toEqual(['7']);
    expect(result.current.isFavorite('7')).toBe(true);

    await act(async () => {
      expect(await result.current.toggleFavorite('42')).toBe(true);
    });
    expect(result.current.isFavorite('42')).toBe(true);
    expect(JSON.parse((await AsyncStorage.getItem(FAVORITES_STORAGE_KEY)) ?? '[]')).toEqual([
      '7',
      '42',
    ]);

    await act(async () => {
      expect(await result.current.toggleFavorite('7')).toBe(true);
    });
    expect(result.current.isFavorite('7')).toBe(false);
  });

  it('garde l’état inchangé et signale l’erreur si l’écriture échoue', async () => {
    const { result } = await renderHook(() => useFavorites(), { wrapper: FavoritesProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('quota dépassé'));
    await act(async () => {
      expect(await result.current.toggleFavorite('42')).toBe(false);
    });
    expect(result.current.favoriteIds).toEqual([]);
    expect(result.current.storageError).toBe(true);
  });
});
