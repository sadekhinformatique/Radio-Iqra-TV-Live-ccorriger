import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useAudio } from '@/audio/AudioProvider';
import { activeStation } from '../config/stations';
import { fakePlayer, resetFakeAudio, setFakeStatus } from './fakes/expo-audio';
import { resetFakeNetwork, setFakeNetworkState } from './fakes/expo-network';
import { AppProviders } from './test-utils';

const TRACK = {
  trackId: '42',
  title: 'Leçon de tafsir',
  url: 'https://a10.asurahosting.com/api/station/524/ondemand/download/42',
};

async function renderAudio() {
  return renderHook(() => useAudio(), { wrapper: AppProviders });
}

beforeEach(async () => {
  await AsyncStorage.clear();
  resetFakeAudio();
  resetFakeNetwork();
});

describe('AudioProvider — lecteur global unique', () => {
  it('démarre le direct en HLS et n’affiche EN DIRECT qu’une fois la lecture réelle', async () => {
    const { result } = await renderAudio();
    expect(result.current.state.phase).toBe('idle');
    expect(result.current.isLiveBadgeVisible).toBe(false);

    await act(async () => {
      result.current.playLive();
    });
    expect(result.current.state.phase).toBe('connecting');
    expect(result.current.isLiveBadgeVisible).toBe(false);
    expect(fakePlayer.replace).toHaveBeenCalledWith({ uri: activeStation.streams.hls });
    expect(fakePlayer.play).toHaveBeenCalled();

    await act(async () => {
      setFakeStatus({ playing: true, isLoaded: true });
    });
    await waitFor(() => expect(result.current.state.phase).toBe('playing'));
    expect(result.current.isLiveBadgeVisible).toBe(true);

    await act(async () => {
      result.current.pause();
    });
    expect(result.current.state.phase).toBe('paused');
    expect(result.current.isLiveBadgeVisible).toBe(false);
    expect(fakePlayer.pause).toHaveBeenCalled();

    await act(async () => {
      result.current.resume();
    });
    expect(result.current.state.phase).toBe('connecting');
    expect(result.current.isLiveBadgeVisible).toBe(false);
    // Reprendre un direct recharge le flux (retour au bord du direct).
    expect(fakePlayer.replace).toHaveBeenLastCalledWith({ uri: activeStation.streams.hls });
    await act(async () => {
      setFakeStatus({ playing: true });
    });
    await waitFor(() => expect(result.current.isLiveBadgeVisible).toBe(true));
  });

  it('bascule sur le MP3 quand le HLS échoue, puis signale l’erreur réelle', async () => {
    const { result } = await renderAudio();
    await act(async () => {
      result.current.playLive();
    });

    await act(async () => {
      setFakeStatus({ error: 'HLS indisponible' });
    });
    await waitFor(() =>
      expect(fakePlayer.replace).toHaveBeenLastCalledWith({ uri: activeStation.streams.mp3 }),
    );
    expect(result.current.state.stream).toBe('mp3');
    expect(result.current.state.phase).toBe('connecting');
    expect(result.current.isLiveBadgeVisible).toBe(false);

    await act(async () => {
      setFakeStatus({ error: null });
    });
    await act(async () => {
      setFakeStatus({ error: 'MP3 indisponible' });
    });
    await waitFor(() => expect(result.current.state.phase).toBe('error'));
    expect(result.current.isLiveBadgeVisible).toBe(false);

    await act(async () => {
      result.current.retry();
    });
    expect(result.current.state.phase).toBe('connecting');
    expect(result.current.state.stream).toBe('hls');
  });

  it('une émission remplace le direct et n’affiche jamais EN DIRECT', async () => {
    const { result } = await renderAudio();
    await act(async () => {
      result.current.playLive();
    });
    await act(async () => {
      setFakeStatus({ playing: true, isLoaded: true });
    });
    await waitFor(() => expect(result.current.isLiveBadgeVisible).toBe(true));

    await act(async () => {
      result.current.playTrack(TRACK);
    });
    expect(fakePlayer.replace).toHaveBeenLastCalledWith({ uri: TRACK.url });
    expect(result.current.state.origin).toBe('on-demand');
    expect(result.current.state.track).toEqual(TRACK);
    expect(result.current.isLiveBadgeVisible).toBe(false);

    await act(async () => {
      setFakeStatus({ playing: true });
    });
    await waitFor(() => expect(result.current.state.phase).toBe('playing'));
    expect(result.current.isLiveBadgeVisible).toBe(false);

    // Retour au direct : même lecteur, une seule source active.
    await act(async () => {
      result.current.playLive();
    });
    expect(fakePlayer.replace).toHaveBeenLastCalledWith({ uri: activeStation.streams.hls });
    expect(result.current.state.origin).toBe('live');
    expect(result.current.state.track).toBeNull();
  });

  it('reste hors ligne sans tenter la connexion quand le réseau est absent', async () => {
    const { result } = await renderAudio();
    await act(async () => {
      setFakeNetworkState({ isConnected: false, isInternetReachable: false });
    });
    await waitFor(() => expect(result.current.state.phase).toBe('offline'));

    await act(async () => {
      result.current.playLive();
    });
    expect(result.current.state.phase).toBe('offline');
    expect(fakePlayer.play).not.toHaveBeenCalled();
    expect(fakePlayer.replace).not.toHaveBeenCalled();
  });

  it('configure le mode arrière-plan et les contrôles d’écran verrouillé pendant la lecture', async () => {
    const { result } = await renderAudio();
    await act(async () => {
      result.current.playLive();
    });
    await act(async () => {
      setFakeStatus({ playing: true, isLoaded: true });
    });
    await waitFor(() => expect(fakePlayer.setActiveForLockScreen).toHaveBeenCalled());
    const firstCall = fakePlayer.setActiveForLockScreen.mock.calls[0];
    expect(firstCall?.[0]).toBe(true);
    expect(firstCall?.[2]).toMatchObject({ isLiveStream: true });

    await act(async () => {
      result.current.stop();
    });
    await waitFor(() => expect(fakePlayer.clearLockScreenControls).toHaveBeenCalled());
    expect(result.current.state.phase).toBe('idle');
  });

  it('règle le volume entre 0 et 1', async () => {
    const { result } = await renderAudio();
    await act(async () => {
      result.current.setVolume(0.4);
    });
    expect(result.current.volume).toBeCloseTo(0.4);
    expect(fakePlayer.volume).toBeCloseTo(0.4);
    await act(async () => {
      result.current.setVolume(2);
    });
    expect(result.current.volume).toBe(1);
    await act(async () => {
      result.current.setVolume(-1);
    });
    expect(result.current.volume).toBe(0);
  });
});
