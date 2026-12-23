import { useNetworkState } from 'expo-network';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { clearOnDemandCache, loadOnDemandCache, saveOnDemandCache } from './cache';
import type { OnDemandResponse } from './contracts';
import { fetchOnDemand } from './stationApi';

export type OnDemandStatus = 'loading' | 'success' | 'stale' | 'error' | 'offline';

export interface OnDemandCatalogValue {
  items: OnDemandResponse;
  status: OnDemandStatus;
  updatedAt: number | null;
  fromCache: boolean;
  refresh: () => void;
  /** Vide le cache du catalogue ; `false` si le stockage est indisponible. */
  clearCache: () => Promise<boolean>;
}

interface CatalogState {
  items: OnDemandResponse;
  status: OnDemandStatus;
  updatedAt: number | null;
  fromCache: boolean;
}

const INITIAL: CatalogState = { items: [], status: 'loading', updatedAt: null, fromCache: false };

/**
 * Catalogue on-demand : cache local versionné puis rafraîchissement réseau.
 * Consommé par l'écran Émissions (phase 4) ; aucune donnée inventée si l'API échoue.
 */
export function useOnDemandCatalog(): OnDemandCatalogValue {
  const network = useNetworkState();
  const isOffline = network.isConnected === false || network.isInternetReachable === false;
  const [state, setState] = useState<CatalogState>(INITIAL);
  const inFlight = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void loadOnDemandCache().then((cached) => {
      if (cancelled || cached === null) return;
      setState((current) =>
        current.items.length > 0
          ? current
          : {
              items: cached.payload,
              status: current.status === 'error' ? 'stale' : current.status,
              updatedAt: cached.fetchedAt,
              fromCache: true,
            },
      );
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    if (isOffline) {
      setState((current) => ({ ...current, status: 'offline' }));
      return;
    }
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const items = await fetchOnDemand();
      const fetchedAt = Date.now();
      setState({ items, status: 'success', updatedAt: fetchedAt, fromCache: false });
      try {
        await saveOnDemandCache(items, fetchedAt);
      } catch {
        // Cache indisponible : le catalogue reste affiché.
      }
    } catch {
      setState((current) => ({
        ...current,
        status: current.items.length > 0 ? 'stale' : 'error',
      }));
    } finally {
      inFlight.current = false;
    }
  }, [isOffline]);

  useEffect(() => {
    if (isOffline) return;
    // Chargement depuis une source externe (réseau), comme pour le direct.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [isOffline, refresh]);

  const clearCache = useCallback(async (): Promise<boolean> => {
    try {
      await clearOnDemandCache();
    } catch {
      return false;
    }
    setState(INITIAL);
    return true;
  }, []);

  const value = useMemo<OnDemandCatalogValue>(
    () => ({
      items: state.items,
      status: isOffline ? 'offline' : state.status,
      updatedAt: state.updatedAt,
      fromCache: state.fromCache,
      refresh: () => {
        void refresh();
      },
      clearCache,
    }),
    [isOffline, state, refresh, clearCache],
  );

  return value;
}
