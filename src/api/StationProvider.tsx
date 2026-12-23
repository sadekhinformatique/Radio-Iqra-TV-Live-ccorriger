import { useNetworkState } from 'expo-network';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState } from 'react-native';

import { loadNowPlayingCache, saveNowPlayingCache } from './cache';
import { fetchNowPlaying } from './stationApi';
import type { NowPlayingResponse } from './contracts';

/** Intervalle de rafraîchissement des métadonnées du direct. */
export const NOW_PLAYING_REFRESH_MS = 30_000;

export type NowPlayingStatus = 'loading' | 'success' | 'stale' | 'error' | 'offline';

export interface StationContextValue {
  nowPlaying: NowPlayingResponse | null;
  nowPlayingStatus: NowPlayingStatus;
  /** Horodatage de la donnée affichée (réseau ou cache). */
  nowPlayingUpdatedAt: number | null;
  /** Vrai si la donnée affichée vient du cache local. */
  nowPlayingFromCache: boolean;
  refreshNowPlaying: () => void;
}

interface NowPlayingState {
  data: NowPlayingResponse | null;
  status: NowPlayingStatus;
  updatedAt: number | null;
  fromCache: boolean;
}

const INITIAL_STATE: NowPlayingState = {
  data: null,
  status: 'loading',
  updatedAt: null,
  fromCache: false,
};

const StationContext = createContext<StationContextValue | null>(null);

/**
 * Fournit les métadonnées du direct une seule fois pour toute l'application
 * (cache local + rafraîchissement périodique quand l'app est active et en ligne).
 */
export function StationProvider({ children }: PropsWithChildren) {
  const network = useNetworkState();
  const isOffline = network.isConnected === false || network.isInternetReachable === false;
  const [state, setState] = useState<NowPlayingState>(INITIAL_STATE);
  const [appActive, setAppActive] = useState(() => AppState.currentState === 'active');
  const inFlight = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void loadNowPlayingCache().then((cached) => {
      if (cancelled || cached === null) return;
      setState((current) =>
        current.data !== null
          ? current
          : {
              data: cached.payload,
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

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      setAppActive(next === 'active');
    });
    return () => subscription.remove();
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    if (isOffline) {
      setState((current) => ({ ...current, status: 'offline' }));
      return;
    }
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const data = await fetchNowPlaying();
      const fetchedAt = Date.now();
      setState({ data, status: 'success', updatedAt: fetchedAt, fromCache: false });
      try {
        await saveNowPlayingCache(data, fetchedAt);
      } catch {
        // Cache indisponible : la donnée reste affichée, rien d'autre à faire.
      }
    } catch {
      setState((current) => ({
        ...current,
        status: current.data === null ? 'error' : 'stale',
      }));
    } finally {
      inFlight.current = false;
    }
  }, [isOffline]);

  useEffect(() => {
    if (isOffline) return;
    // Chargement initial et rafraîchissement depuis une source externe (réseau) :
    // exception justifiée à la règle heuristique set-state-in-effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    if (!appActive) return;
    const timer = setInterval(() => {
      void refresh();
    }, NOW_PLAYING_REFRESH_MS);
    return () => clearInterval(timer);
  }, [appActive, isOffline, refresh]);

  const refreshNowPlaying = useCallback((): void => {
    void refresh();
  }, [refresh]);

  const value = useMemo<StationContextValue>(
    () => ({
      nowPlaying: state.data,
      // L'absence de réseau est dérivée (jamais stockée) : aucun état mensonger.
      nowPlayingStatus: isOffline ? 'offline' : state.status,
      nowPlayingUpdatedAt: state.updatedAt,
      nowPlayingFromCache: state.fromCache,
      refreshNowPlaying,
    }),
    [isOffline, state, refreshNowPlaying],
  );

  return <StationContext.Provider value={value}>{children}</StationContext.Provider>;
}

export function useStation(): StationContextValue {
  const value = useContext(StationContext);
  if (value === null) {
    throw new Error('useStation doit être utilisé dans <StationProvider>.');
  }
  return value;
}
