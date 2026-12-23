import { describe, expect, it } from '@jest/globals';

import {
  initialPlayerState,
  isLiveBadgeVisible,
  reducePlayer,
  toHomeStatus,
  toPlayerBadge,
  type PlaybackSnapshot,
  type PlayerEvent,
  type PlayerPhase,
  type PlayerState,
  type TrackInfo,
} from '@/audio/playerMachine';

const CONNECTING: PlaybackSnapshot = {
  playing: false,
  isBuffering: true,
  isLoaded: false,
  error: null,
  didJustFinish: false,
};
const PLAYING: PlaybackSnapshot = {
  playing: true,
  isBuffering: false,
  isLoaded: true,
  error: null,
  didJustFinish: false,
};
const STALLED: PlaybackSnapshot = {
  playing: false,
  isBuffering: false,
  isLoaded: true,
  error: null,
  didJustFinish: false,
};

const TRACK: TrackInfo = {
  trackId: '42',
  title: 'Leçon de tafsir',
  url: 'https://a10.asurahosting.com/api/station/524/ondemand/download/42',
};

function run(state: PlayerState, events: PlayerEvent[]): PlayerState {
  return events.reduce((current, event) => reducePlayer(current, event).state, state);
}

describe('machine du lecteur unique', () => {
  it('démarre au repos sans jamais afficher EN DIRECT', () => {
    expect(initialPlayerState.phase).toBe('idle');
    expect(isLiveBadgeVisible(initialPlayerState)).toBe(false);
    expect(toHomeStatus(initialPlayerState)).toBe('ready');
    expect(toPlayerBadge(initialPlayerState)).toBe('ready');
  });

  it('passe en connexion HLS, puis en lecture réelle seulement au signal du lecteur', () => {
    const connecting = run(initialPlayerState, [{ type: 'request-live' }]);
    expect(connecting.phase).toBe('connecting');
    expect(connecting.stream).toBe('hls');
    expect(connecting.origin).toBe('live');
    expect(isLiveBadgeVisible(connecting)).toBe(false);
    expect(toHomeStatus(connecting)).toBe('connecting');

    const stillConnecting = run(connecting, [{ type: 'status', status: CONNECTING }]);
    expect(stillConnecting.phase).toBe('connecting');
    expect(isLiveBadgeVisible(stillConnecting)).toBe(false);

    const playing = run(stillConnecting, [{ type: 'status', status: PLAYING }]);
    expect(playing.phase).toBe('playing');
    expect(isLiveBadgeVisible(playing)).toBe(true);
    expect(toHomeStatus(playing)).toBe('playing');
    expect(toPlayerBadge(playing)).toBe('live');
  });

  it('peut démarrer directement en MP3 (web) sans tenter un second repli', () => {
    const connecting = run(initialPlayerState, [{ type: 'request-live', stream: 'mp3' }]);
    expect(connecting.stream).toBe('mp3');
    expect(connecting.fallbackAttempted).toBe(true);

    const failed = reducePlayer(connecting, {
      type: 'status',
      status: { ...CONNECTING, error: 'flux indisponible' },
    });
    expect(failed.state.phase).toBe('error');
    expect(failed.fallback).toBe(false);
  });

  it('retire EN DIRECT dès la pause et ne le remet qu’après lecture réelle', () => {
    const playing = run(initialPlayerState, [
      { type: 'request-live' },
      { type: 'status', status: PLAYING },
    ]);
    const paused = run(playing, [{ type: 'pause' }]);
    expect(paused.phase).toBe('paused');
    expect(isLiveBadgeVisible(paused)).toBe(false);
    expect(toHomeStatus(paused)).toBe('paused');
    expect(toPlayerBadge(paused)).toBe('paused');

    const resuming = run(paused, [{ type: 'resume' }]);
    expect(resuming.phase).toBe('connecting');
    expect(isLiveBadgeVisible(resuming)).toBe(false);

    const resumed = run(resuming, [{ type: 'status', status: PLAYING }]);
    expect(resumed.phase).toBe('playing');
    expect(isLiveBadgeVisible(resumed)).toBe(true);
  });

  it('bascule automatiquement du HLS au MP3 une seule fois en cas d’erreur', () => {
    const connecting = run(initialPlayerState, [{ type: 'request-live' }]);
    const transition = reducePlayer(connecting, {
      type: 'status',
      status: { ...CONNECTING, error: 'HLS indisponible' },
    });
    expect(transition.fallback).toBe(true);
    expect(transition.state.stream).toBe('mp3');
    expect(transition.state.fallbackAttempted).toBe(true);
    expect(transition.state.phase).toBe('connecting');
    expect(isLiveBadgeVisible(transition.state)).toBe(false);

    const mp3Playing = run(transition.state, [{ type: 'status', status: PLAYING }]);
    expect(mp3Playing.phase).toBe('playing');
    expect(isLiveBadgeVisible(mp3Playing)).toBe(true);

    const failed = reducePlayer(mp3Playing, {
      type: 'status',
      status: { ...CONNECTING, error: 'MP3 indisponible' },
    });
    expect(failed.fallback).toBe(false);
    expect(failed.state.phase).toBe('error');
    expect(isLiveBadgeVisible(failed.state)).toBe(false);
    expect(toHomeStatus(failed.state)).toBe('error');

    // Une nouvelle tentative repart du HLS prioritaire.
    const retried = run(failed.state, [{ type: 'retry' }]);
    expect(retried.phase).toBe('connecting');
    expect(retried.stream).toBe('hls');
    expect(retried.fallbackAttempted).toBe(false);
  });

  it('applique le même repli quand la connexion HLS dépasse le délai', () => {
    const connecting = run(initialPlayerState, [{ type: 'request-live' }]);
    const timeout = reducePlayer(connecting, { type: 'fallback-timeout' });
    expect(timeout.fallback).toBe(true);
    expect(timeout.state.stream).toBe('mp3');

    const second = reducePlayer(timeout.state, { type: 'fallback-timeout' });
    expect(second.fallback).toBe(false);
    expect(second.state.phase).toBe('error');
  });

  it('ne montre jamais EN DIRECT pour une émission on-demand', () => {
    const connecting = run(initialPlayerState, [{ type: 'request-track', track: TRACK }]);
    expect(connecting.origin).toBe('on-demand');
    expect(isLiveBadgeVisible(connecting)).toBe(false);

    const playing = run(connecting, [{ type: 'status', status: PLAYING }]);
    expect(playing.phase).toBe('playing');
    expect(isLiveBadgeVisible(playing)).toBe(false);
    expect(toPlayerBadge(playing)).toBe('ondemand');
    // La carte Direct reste le contrôle du direct : elle n'annonce pas l'émission.
    expect(toHomeStatus(playing)).toBe('ready');

    const ended = run(playing, [
      { type: 'status', status: { ...PLAYING, playing: false, didJustFinish: true } },
    ]);
    expect(ended.phase).toBe('ended');
    expect(isLiveBadgeVisible(ended)).toBe(false);
    expect(toPlayerBadge(ended)).toBe('paused');
  });

  it('un échec on-demand va directement en erreur sans repli MP3', () => {
    const connecting = run(initialPlayerState, [{ type: 'request-track', track: TRACK }]);
    const transition = reducePlayer(connecting, {
      type: 'status',
      status: { ...CONNECTING, error: 'fichier absent' },
    });
    expect(transition.fallback).toBe(false);
    expect(transition.state.phase).toBe('error');
  });

  it('gère le hors ligne puis le retour du réseau sans état mensonger', () => {
    const offline = run(initialPlayerState, [{ type: 'offline' }]);
    expect(offline.phase).toBe('offline');
    expect(toHomeStatus(offline)).toBe('offline');
    expect(isLiveBadgeVisible(offline)).toBe(false);

    const online = run(offline, [{ type: 'online' }]);
    expect(online.phase).toBe('idle');
    expect(online.origin).toBeNull();
  });

  it('une lecture en cours n’est pas déclarée hors ligne sur une simple perte réseau', () => {
    const playing = run(initialPlayerState, [
      { type: 'request-live' },
      { type: 'status', status: PLAYING },
    ]);
    const afterOffline = run(playing, [{ type: 'offline' }]);
    expect(afterOffline.phase).toBe('playing');
    expect(isLiveBadgeVisible(afterOffline)).toBe(true);
  });

  it('un état bloqué en connexion puis chargé sans lecture devient une pause réelle', () => {
    const connecting = run(initialPlayerState, [{ type: 'request-live' }]);
    const paused = run(connecting, [{ type: 'status', status: STALLED }]);
    expect(paused.phase).toBe('paused');
    expect(isLiveBadgeVisible(paused)).toBe(false);
  });

  it('arrêter revient à l’état initial', () => {
    const playing = run(initialPlayerState, [
      { type: 'request-live' },
      { type: 'status', status: PLAYING },
      { type: 'stop' },
    ]);
    expect(playing).toEqual(initialPlayerState);
  });

  it('invariant : EN DIRECT est vrai uniquement si phase « playing » et origine « live »', () => {
    const phases: PlayerPhase[] = [
      'idle',
      'connecting',
      'playing',
      'paused',
      'ended',
      'error',
      'offline',
    ];
    for (const phase of phases) {
      for (const origin of [null, 'live', 'on-demand'] as const) {
        const state: PlayerState = { ...initialPlayerState, phase, origin };
        expect(isLiveBadgeVisible(state)).toBe(phase === 'playing' && origin === 'live');
      }
    }
  });
});
