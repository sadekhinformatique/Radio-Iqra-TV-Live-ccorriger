import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';

import { loadFavorites, saveFavorites } from '@/storage/library';

export interface FavoritesContextValue {
  favoriteIds: string[];
  hydrated: boolean;
  storageError: boolean;
  isFavorite: (trackId: string) => boolean;
  /** Ajoute ou retire un favori ; `false` si l'écriture a échoué (état inchangé). */
  toggleFavorite: (trackId: string) => Promise<boolean>;
  /** Efface tous les favoris ; `false` si l'écriture a échoué (état inchangé). */
  clearFavorites: () => Promise<boolean>;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

/** Favoris persistés sur l'appareil (`iqra.favorites.v1`). */
export function FavoritesProvider({ children }: PropsWithChildren) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const idsRef = useRef<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    void loadFavorites()
      .then((ids) => {
        if (cancelled) return;
        idsRef.current = ids;
        setFavoriteIds(ids);
      })
      .catch(() => {
        if (!cancelled) setStorageError(true);
      })
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleFavorite = useCallback(async (trackId: string): Promise<boolean> => {
    const current = idsRef.current;
    const next = current.includes(trackId)
      ? current.filter((id) => id !== trackId)
      : [...current, trackId];
    try {
      await saveFavorites(next);
    } catch {
      setStorageError(true);
      return false;
    }
    idsRef.current = next;
    setFavoriteIds(next);
    setStorageError(false);
    return true;
  }, []);

  const clearFavorites = useCallback(async (): Promise<boolean> => {
    if (idsRef.current.length === 0) return true;
    try {
      await saveFavorites([]);
    } catch {
      setStorageError(true);
      return false;
    }
    idsRef.current = [];
    setFavoriteIds([]);
    setStorageError(false);
    return true;
  }, []);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favoriteIds,
      hydrated,
      storageError,
      isFavorite: (trackId: string) => favoriteSet.has(trackId),
      toggleFavorite,
      clearFavorites,
    }),
    [favoriteIds, favoriteSet, hydrated, storageError, toggleFavorite, clearFavorites],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const value = useContext(FavoritesContext);
  if (value === null) throw new Error('useFavorites doit être utilisé dans <FavoritesProvider>.');
  return value;
}
