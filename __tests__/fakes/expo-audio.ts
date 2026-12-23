import { jest } from '@jest/globals';
import { useSyncExternalStore } from 'react';

/**
 * Faux lecteur `expo-audio` pour Jest : reproduit l'API réellement utilisée
 * (statut réactif, commandes espionnées) sans module natif.
 */

export interface FakeAudioStatus {
  playing: boolean;
  isBuffering: boolean;
  isLoaded: boolean;
  error: string | null;
  didJustFinish: boolean;
  currentTime: number;
  duration: number;
}

const INITIAL_STATUS: FakeAudioStatus = {
  playing: false,
  isBuffering: false,
  isLoaded: false,
  error: null,
  didJustFinish: false,
  currentTime: 0,
  duration: 0,
};

let status: FakeAudioStatus = { ...INITIAL_STATUS };
const listeners = new Set<() => void>();

export const fakePlayer = {
  id: 'fake-player',
  volume: 1,
  play: jest.fn(),
  pause: jest.fn(),
  replace: jest.fn(),
  remove: jest.fn(),
  seekTo: jest.fn(async () => {}),
  setPlaybackRate: jest.fn(),
  setActiveForLockScreen: jest.fn(),
  updateLockScreenMetadata: jest.fn(),
  clearLockScreenControls: jest.fn(),
};

export function setFakeStatus(next: Partial<FakeAudioStatus>): void {
  status = { ...status, ...next };
  for (const listener of listeners) listener();
}

export function getFakeStatus(): FakeAudioStatus {
  return status;
}

export function resetFakeAudio(): void {
  status = { ...INITIAL_STATUS };
  fakePlayer.volume = 1;
  fakePlayer.play.mockClear();
  fakePlayer.pause.mockClear();
  fakePlayer.replace.mockClear();
  fakePlayer.remove.mockClear();
  fakePlayer.seekTo.mockClear();
  fakePlayer.setPlaybackRate.mockClear();
  fakePlayer.setActiveForLockScreen.mockClear();
  fakePlayer.updateLockScreenMetadata.mockClear();
  fakePlayer.clearLockScreenControls.mockClear();
  for (const listener of listeners) listener();
}

export function useAudioPlayer(): typeof fakePlayer {
  return fakePlayer;
}

export function useAudioPlayerStatus(): FakeAudioStatus {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => status,
  );
}

export const setAudioModeAsync = jest.fn(async () => {});
export const requestNotificationPermissionsAsync = jest.fn(async () => ({
  granted: true,
  status: 'granted',
}));
export const setIsAudioActiveAsync = jest.fn(async () => {});
