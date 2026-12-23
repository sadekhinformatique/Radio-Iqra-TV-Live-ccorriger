/**
 * Machine d'états pure du lecteur global unique.
 *
 * Règle de vérité : le badge « EN DIRECT » n'est visible que si le flux direct
 * est réellement en lecture (`phase === 'playing'` ET `origin === 'live'`).
 * Une connexion, une pause, une erreur, un état hors ligne ou la lecture d'une
 * émission on-demand ne l'affichent jamais.
 */

export type PlayerOrigin = 'live' | 'on-demand';
export type LiveStream = 'hls' | 'mp3';

export type PlayerPhase =
  | 'idle'
  | 'connecting'
  | 'playing'
  | 'paused'
  | 'ended'
  | 'error'
  | 'offline';

export interface TrackInfo {
  trackId: string;
  title: string;
  artist?: string;
  /** URL HTTPS validée du fichier audio. */
  url: string;
  /** Vrai pour un fichier téléchargé sur l'appareil (lisible hors ligne). */
  isLocal?: boolean;
}

export interface PlayerState {
  phase: PlayerPhase;
  origin: PlayerOrigin | null;
  /** Flux du direct actuellement tenté : HLS prioritaire, MP3 en secours. */
  stream: LiveStream;
  /** Vrai une fois le flux de secours MP3 tenté pour la demande en cours. */
  fallbackAttempted: boolean;
  /** Émission on-demand en cours (null pour le direct). */
  track: TrackInfo | null;
}

export const initialPlayerState: PlayerState = {
  phase: 'idle',
  origin: null,
  stream: 'hls',
  fallbackAttempted: false,
  track: null,
};

export interface PlaybackSnapshot {
  playing: boolean;
  isBuffering: boolean;
  isLoaded: boolean;
  error: string | null;
  didJustFinish: boolean;
}

export type PlayerEvent =
  | { type: 'request-live'; stream?: LiveStream }
  | { type: 'request-track'; track: TrackInfo }
  | { type: 'status'; status: PlaybackSnapshot }
  | { type: 'fallback-timeout' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'retry' }
  | { type: 'stop' }
  | { type: 'offline' }
  | { type: 'online' };

export interface PlayerTransition {
  state: PlayerState;
  /** Vrai si le lecteur doit charger le flux MP3 de secours. */
  fallback: boolean;
}

function noop(state: PlayerState): PlayerTransition {
  return { state, fallback: false };
}
function requestLive(stream: LiveStream = 'hls'): PlayerTransition {
  return {
    state: {
      phase: 'connecting',
      origin: 'live',
      stream,
      // En démarrant directement en MP3 (web), il n'y a plus de repli à tenter.
      fallbackAttempted: stream === 'mp3',
      track: null,
    },
    fallback: false,
  };
}

function requestTrack(track: TrackInfo): PlayerTransition {
  return {
    state: {
      phase: 'connecting',
      origin: 'on-demand',
      stream: 'hls',
      fallbackAttempted: false,
      track,
    },
    fallback: false,
  };
}

/** Transition pure : nouvel état + éventuelle action de repli à exécuter. */
export function reducePlayer(state: PlayerState, event: PlayerEvent): PlayerTransition {
  switch (event.type) {
    case 'request-live':
      return requestLive(event.stream);

    case 'request-track':
      return requestTrack(event.track);

    case 'fallback-timeout': {
      if (state.phase !== 'connecting' || state.origin !== 'live') return noop(state);
      if (state.stream === 'hls' && !state.fallbackAttempted) {
        return {
          state: { ...state, stream: 'mp3', fallbackAttempted: true },
          fallback: true,
        };
      }
      return { state: { ...state, phase: 'error' }, fallback: false };
    }

    case 'status': {
      const { status } = event;
      if (state.phase === 'idle' || state.phase === 'error' || state.phase === 'ended') {
        return noop(state);
      }
      if (status.error) {
        if (state.origin === 'live' && state.stream === 'hls' && !state.fallbackAttempted) {
          return {
            state: { ...state, phase: 'connecting', stream: 'mp3', fallbackAttempted: true },
            fallback: true,
          };
        }
        return { state: { ...state, phase: 'error' }, fallback: false };
      }
      if (state.origin === 'on-demand' && status.didJustFinish) {
        return { state: { ...state, phase: 'ended' }, fallback: false };
      }
      if (status.playing) {
        return state.phase === 'playing' ? noop(state) : { state: { ...state, phase: 'playing' }, fallback: false };
      }
      if (state.phase === 'playing') {
        const stalled = !status.isLoaded || status.isBuffering;
        return { state: { ...state, phase: stalled ? 'connecting' : 'paused' }, fallback: false };
      }
      if (state.phase === 'connecting' && status.isLoaded && !status.isBuffering) {
        return { state: { ...state, phase: 'paused' }, fallback: false };
      }
      return noop(state);
    }

    case 'pause':
      if (state.phase === 'playing' || state.phase === 'connecting') {
        return { state: { ...state, phase: 'paused' }, fallback: false };
      }
      return noop(state);

    case 'resume':
      if (state.phase === 'paused' || state.phase === 'ended') {
        return { state: { ...state, phase: 'connecting' }, fallback: false };
      }
      return noop(state);

    case 'retry':
      if (state.origin === 'on-demand' && state.track) return requestTrack(state.track);
      return requestLive();

    case 'stop':
      return { state: initialPlayerState, fallback: false };

    case 'offline':
      if (state.phase === 'playing' || state.phase === 'offline') return noop(state);
      return { state: { ...state, phase: 'offline' }, fallback: false };

    case 'online':
      if (state.phase !== 'offline') return noop(state);
      if (state.origin === 'on-demand' && state.track) {
        return { state: { ...state, phase: 'paused' }, fallback: false };
      }
      return { state: { ...initialPlayerState }, fallback: false };
  }
}

/** Badge « EN DIRECT » : uniquement pendant la lecture réelle du flux direct. */
export function isLiveBadgeVisible(state: PlayerState): boolean {
  return state.phase === 'playing' && state.origin === 'live';
}

export function isPlaying(state: PlayerState): boolean {
  return state.phase === 'playing';
}

export type HomeStatus = 'ready' | 'connecting' | 'playing' | 'paused' | 'error' | 'offline';

/**
 * État de la carte Direct de l'accueil. La carte est le contrôle du direct :
 * une émission on-demand en cours ne la fait jamais passer en « EN DIRECT ».
 */
export function toHomeStatus(state: PlayerState): HomeStatus {
  if (state.phase === 'offline') return 'offline';
  if (state.origin !== 'live') return 'ready';
  switch (state.phase) {
    case 'connecting':
      return 'connecting';
    case 'playing':
      return 'playing';
    case 'paused':
    case 'ended':
      return 'paused';
    case 'error':
      return 'error';
    default:
      return 'ready';
  }
}

export type PlayerBadge =
  | 'ready'
  | 'connecting'
  | 'live'
  | 'ondemand'
  | 'paused'
  | 'error'
  | 'offline';

/** Badge du lecteur plein écran et du mini-lecteur. */
export function toPlayerBadge(state: PlayerState): PlayerBadge {
  switch (state.phase) {
    case 'playing':
      return state.origin === 'live' ? 'live' : 'ondemand';
    case 'connecting':
      return 'connecting';
    case 'paused':
    case 'ended':
      return 'paused';
    case 'error':
      return 'error';
    case 'offline':
      return 'offline';
    default:
      return 'ready';
  }
}
