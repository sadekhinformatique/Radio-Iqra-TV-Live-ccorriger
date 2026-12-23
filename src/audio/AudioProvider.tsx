import {
  requestNotificationPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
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
import { Platform } from 'react-native';

import { activeStation } from '../../config/stations';
import { useStation } from '@/api/StationProvider';
import { displayTitle } from '@/api/contracts';
import { useI18n } from '@/i18n/I18nProvider';

import {
  initialPlayerState,
  isLiveBadgeVisible as selectLiveBadge,
  isPlaying as selectIsPlaying,
  reducePlayer,
  type PlayerEvent,
  type PlayerState,
  type PlayerTransition,
  type TrackInfo,
} from './playerMachine';

/** Délai avant de basculer du HLS vers le flux MP3 de secours. */
export const FALLBACK_TIMEOUT_MS = 15_000;

export interface AudioContextValue {
  state: PlayerState;
  /** Vrai UNIQUEMENT si le direct est réellement en lecture. */
  isLiveBadgeVisible: boolean;
  isPlaying: boolean;
  volume: number;
  setVolume: (volume: number) => void;
  /** Position de lecture en secondes (0 pour un direct sans durée). */
  position: number;
  /** Durée du média en secondes, 0 si inconnue (direct). */
  duration: number;
  /** Vitesse de lecture appliquée (0,5 à 2). */
  rate: number;
  setRate: (rate: number) => void;
  seekTo: (seconds: number) => void;
  playLive: () => void;
  playTrack: (track: TrackInfo) => void;
  /** Action du bouton principal selon l'état courant. */
  toggle: () => void;
  pause: () => void;
  resume: () => void;
  retry: () => void;
  stop: () => void;
}

const AudioContext = createContext<AudioContextValue | null>(null);

/**
 * Lecteur audio global unique (`expo-audio`) : un seul flux à la fois,
 * HLS prioritaire avec repli MP3 automatique, mode arrière-plan et
 * métadonnées d'écran verrouillé. Aucune autre bibliothèque audio.
 */
export function AudioProvider({ children }: PropsWithChildren) {
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const network = useNetworkState();
  const isOffline = network.isConnected === false || network.isInternetReachable === false;
  const { nowPlaying } = useStation();
  const { t } = useI18n();

  const [state, setState] = useState<PlayerState>(initialPlayerState);
  const stateRef = useRef<PlayerState>(initialPlayerState);
  const [volume, setVolumeState] = useState(1);
  const [rate, setRateState] = useState(1);
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notificationRequested = useRef(false);
  const lockActive = useRef(false);

  const apply = useCallback((event: PlayerEvent): PlayerTransition => {
    const transition = reducePlayer(stateRef.current, event);
    stateRef.current = transition.state;
    setState(transition.state);
    return transition;
  }, []);

  const clearFallback = useCallback((): void => {
    if (fallbackTimer.current !== null) {
      clearTimeout(fallbackTimer.current);
      fallbackTimer.current = null;
    }
  }, []);

  const loadSource = useCallback(
    (url: string): void => {
      player.replace({ uri: url });
      player.play();
    },
    [player],
  );

  const armFallback = useCallback((): void => {
    clearFallback();
    fallbackTimer.current = setTimeout(() => {
      fallbackTimer.current = null;
      const transition = reducePlayer(stateRef.current, { type: 'fallback-timeout' });
      stateRef.current = transition.state;
      setState(transition.state);
      if (transition.fallback) {
        loadSource(activeStation.streams.mp3);
      }
    }, FALLBACK_TIMEOUT_MS);
  }, [clearFallback, loadSource]);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch(() => {
      // Mode audio indisponible (web/tests) : la lecture simple reste possible.
    });
  }, []);

  // Réagit aux états réels du lecteur natif (jamais aux intentions).
  useEffect(() => {
    const transition = reducePlayer(stateRef.current, {
      type: 'status',
      status: {
        playing: status.playing,
        isBuffering: status.isBuffering,
        isLoaded: status.isLoaded,
        error: status.error,
        didJustFinish: status.didJustFinish,
      },
    });
    if (transition.state !== stateRef.current) {
      stateRef.current = transition.state;
      setState(transition.state);
    }
    if (transition.fallback) {
      loadSource(activeStation.streams.mp3);
    }
    if (
      transition.state.phase === 'playing' ||
      transition.state.phase === 'paused' ||
      transition.state.phase === 'ended' ||
      transition.state.phase === 'error'
    ) {
      clearFallback();
    }
  }, [status, loadSource, clearFallback]);

  // Le réseau perdu n'arrête pas une lecture déjà en cours (tampon), mais
  // empêche toute nouvelle connexion et affiche l'état hors ligne.
  useEffect(() => {
    if (isOffline) {
      const transition = apply({ type: 'offline' });
      if (transition.state.phase !== 'playing') {
        try {
          player.pause();
        } catch {
          // Lecteur déjà libéré : sans conséquence.
        }
        clearFallback();
      }
    } else {
      apply({ type: 'online' });
    }
  }, [apply, clearFallback, isOffline, player]);

  const requestNotificationPermission = useCallback((): void => {
    if (Platform.OS !== 'android' || notificationRequested.current) return;
    notificationRequested.current = true;
    requestNotificationPermissionsAsync().catch(() => {
      // Permission refusée : la lecture reste possible, les contrôles système peuvent manquer.
    });
  }, []);

  const playLive = useCallback((): void => {
    if (isOffline) {
      apply({ type: 'offline' });
      return;
    }
    requestNotificationPermission();
    // Le HLS adaptatif n'est lisible nativement que sur certains navigateurs :
    // sur le web, démarrer directement sur le MP3 Icecast évite 15 s d'attente.
    const stream = Platform.OS === 'web' ? 'mp3' : activeStation.streams.preferred;
    apply({ type: 'request-live', stream });
    loadSource(stream === 'mp3' ? activeStation.streams.mp3 : activeStation.streams.hls);
    if (stream === 'hls') armFallback();
    else clearFallback();
  }, [apply, armFallback, clearFallback, isOffline, loadSource, requestNotificationPermission]);

  const playTrack = useCallback(
    (track: TrackInfo): void => {
      if (isOffline && !track.isLocal) {
        apply({ type: 'offline' });
        return;
      }
      requestNotificationPermission();
      apply({ type: 'request-track', track });
      loadSource(track.url);
      clearFallback();
    },
    [apply, clearFallback, isOffline, loadSource, requestNotificationPermission],
  );

  const pause = useCallback((): void => {
    const current = stateRef.current;
    if (current.phase !== 'playing' && current.phase !== 'connecting') return;
    apply({ type: 'pause' });
    clearFallback();
    player.pause();
  }, [apply, clearFallback, player]);

  const resume = useCallback((): void => {
    const current = stateRef.current;
    if (current.phase !== 'paused' && current.phase !== 'ended') return;
    apply({ type: 'resume' });
    if (current.origin === 'live') {
      // Reprendre un direct en pause peut être décalé : on recharge le flux.
      loadSource(
        current.stream === 'hls' ? activeStation.streams.hls : activeStation.streams.mp3,
      );
      armFallback();
    } else {
      player.play();
    }
  }, [apply, armFallback, loadSource, player]);

  const retry = useCallback((): void => {
    if (isOffline) {
      apply({ type: 'offline' });
      return;
    }
    const transition = apply({ type: 'retry' });
    const next = transition.state;
    if (next.phase !== 'connecting') return;
    if (next.origin === 'live') {
      loadSource(next.stream === 'hls' ? activeStation.streams.hls : activeStation.streams.mp3);
      armFallback();
    } else if (next.track) {
      loadSource(next.track.url);
      clearFallback();
    }
  }, [apply, armFallback, clearFallback, isOffline, loadSource]);

  const stop = useCallback((): void => {
    apply({ type: 'stop' });
    clearFallback();
    try {
      player.pause();
      player.replace(null);
      player.clearLockScreenControls();
    } catch {
      // Lecteur déjà libéré : sans conséquence.
    }
    lockActive.current = false;
  }, [apply, clearFallback, player]);

  const toggle = useCallback((): void => {
    switch (stateRef.current.phase) {
      case 'playing':
        pause();
        break;
      case 'connecting':
        stop();
        break;
      case 'paused':
      case 'ended':
        resume();
        break;
      case 'error':
      case 'offline':
        retry();
        break;
      default:
        playLive();
    }
  }, [pause, playLive, resume, retry, stop]);

  const setVolume = useCallback(
    (next: number): void => {
      const clamped = Math.min(1, Math.max(0, next));
      setVolumeState(clamped);
      try {
        // expo-audio expose le volume comme propriété de l'objet natif (API documentée).
        // eslint-disable-next-line react-hooks/immutability
        player.volume = clamped;
      } catch {
        // Lecteur libéré : le volume sera réappliqué au prochain démarrage.
      }
    },
    [player],
  );

  const setRate = useCallback(
    (next: number): void => {
      const clamped = Math.min(2, Math.max(0.5, next));
      setRateState(clamped);
      try {
        player.setPlaybackRate(clamped, 'high');
      } catch {
        // Lecteur libéré ou non supporté : la vitesse par défaut reste appliquée.
      }
    },
    [player],
  );

  const seekTo = useCallback(
    (seconds: number): void => {
      void player.seekTo(Math.max(0, seconds)).catch(() => undefined);
    },
    [player],
  );

  const lockMetadata = useMemo(() => {
    const song = nowPlaying?.now_playing.song;
    const onAirTitle = song ? displayTitle(song) : '';
    const onAirArtist = song?.artist.trim() ?? '';
    if (state.origin === 'on-demand') {
      return {
        title: state.track?.title ?? activeStation.name,
        artist: state.track?.artist?.trim() || activeStation.name,
        albumTitle: activeStation.name,
      };
    }
    return {
      title: onAirTitle || t('player.liveLabel'),
      artist: onAirArtist || activeStation.name,
      albumTitle: activeStation.name,
    };
  }, [nowPlaying, state.origin, state.track, t]);

  // Métadonnées d'écran verrouillé (arrière-plan). Une seule session système.
  useEffect(() => {
    const wantsControls =
      state.origin !== null &&
      (state.phase === 'connecting' || state.phase === 'playing' || state.phase === 'paused');
    if (!wantsControls) {
      if (lockActive.current) {
        try {
          player.clearLockScreenControls();
        } catch {
          // Contrôles système indisponibles : sans conséquence.
        }
        lockActive.current = false;
      }
      return;
    }
    try {
      if (!lockActive.current) {
        player.setActiveForLockScreen(true, lockMetadata, {
          isLiveStream: state.origin === 'live',
          showSeekBackward: state.origin === 'on-demand',
          showSeekForward: state.origin === 'on-demand',
        });
        lockActive.current = true;
      } else {
        player.updateLockScreenMetadata(lockMetadata);
      }
    } catch {
      lockActive.current = false;
    }
  }, [lockMetadata, player, state.origin, state.phase]);

  useEffect(() => {
    return () => {
      if (fallbackTimer.current !== null) {
        clearTimeout(fallbackTimer.current);
        fallbackTimer.current = null;
      }
    };
  }, []);

  const value = useMemo<AudioContextValue>(
    () => ({
      state,
      isLiveBadgeVisible: selectLiveBadge(state),
      isPlaying: selectIsPlaying(state),
      volume,
      setVolume,
      position: status.currentTime ?? 0,
      duration: status.duration ?? 0,
      rate,
      setRate,
      seekTo,
      playLive,
      playTrack,
      toggle,
      pause,
      resume,
      retry,
      stop,
    }),
    [
      state,
      volume,
      setVolume,
      status.currentTime,
      status.duration,
      rate,
      setRate,
      seekTo,
      playLive,
      playTrack,
      toggle,
      pause,
      resume,
      retry,
      stop,
    ],
  );

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio(): AudioContextValue {
  const value = useContext(AudioContext);
  if (value === null) {
    throw new Error('useAudio doit être utilisé dans <AudioProvider>.');
  }
  return value;
}
