import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { View } from 'react-native';

import { useAudio } from '@/audio/AudioProvider';
import { Button, MiniPlayer } from '@/ui';

import { fakePlayer, resetFakeAudio, setFakeStatus } from './fakes/expo-audio';
import { resetFakeNetwork, setFakeNetworkState } from './fakes/expo-network';
import { FR_SETTINGS, renderWithProviders, seedSettings } from './test-utils';

const TRACK = {
  trackId: '42',
  title: 'Leçon de tafsir',
  url: 'https://a10.asurahosting.com/api/station/524/ondemand/download/42',
};

function Harness() {
  const audio = useAudio();
  return (
    <View>
      <Button label="Direct" onPress={audio.playLive} testID="start-live" />
      <Button label="Émission" onPress={() => audio.playTrack(TRACK)} testID="start-track" />
      <MiniPlayer />
    </View>
  );
}

beforeEach(async () => {
  await AsyncStorage.clear();
  resetFakeAudio();
  resetFakeNetwork();
  await seedSettings(FR_SETTINGS);
});

describe('MiniPlayer — état réel et badge EN DIRECT vérifique', () => {
  it('au repos : station visible, aucun badge EN DIRECT, action « Écouter le direct »', async () => {
    await renderWithProviders(<Harness />);
    expect(await screen.findByText('RADIO IQRA BF')).toBeTruthy();
    expect(screen.getByTestId('mini-player-title')).toHaveTextContent('Prêt à écouter');
    expect(screen.queryByTestId('mini-live-badge')).toBeNull();
    expect(screen.getByTestId('mini-player-action')).toHaveProp('accessibilityLabel', 'Écouter le direct');
  });

  it('pendant la connexion : libellé de connexion, aucun badge, bouton occupé', async () => {
    await renderWithProviders(<Harness />);
    await fireEvent.press(screen.getByTestId('start-live'));
    await waitFor(() =>
      expect(screen.getByTestId('mini-player-title')).toHaveTextContent('Connexion au flux audio…'),
    );
    expect(screen.queryByTestId('mini-live-badge')).toBeNull();
    expect(screen.getByTestId('mini-player-action')).toHaveProp('accessibilityState', {
      disabled: true,
      busy: true,
    });
  });

  it('en lecture réelle : badge EN DIRECT puis disparition à la pause', async () => {
    await renderWithProviders(<Harness />);
    await fireEvent.press(screen.getByTestId('start-live'));
    await act(async () => {
      setFakeStatus({ playing: true, isLoaded: true });
    });
    await waitFor(() => expect(screen.getByTestId('mini-live-badge')).toBeTruthy());
    expect(screen.getByTestId('mini-player-action')).toHaveProp('accessibilityLabel', 'Mettre en pause');

    await fireEvent.press(screen.getByTestId('mini-player-action'));
    await waitFor(() => expect(screen.queryByTestId('mini-live-badge')).toBeNull());
    expect(screen.getByTestId('mini-player-title')).toHaveTextContent('Lecture en pause');
    expect(fakePlayer.pause).toHaveBeenCalled();
  });

  it('une émission jouée n’affiche jamais EN DIRECT', async () => {
    await renderWithProviders(<Harness />);
    await fireEvent.press(screen.getByTestId('start-track'));
    await act(async () => {
      setFakeStatus({ playing: true, isLoaded: true });
    });
    await waitFor(() => expect(screen.getByTestId('mini-player-title')).toHaveTextContent('Leçon de tafsir'));
    expect(screen.queryByTestId('mini-live-badge')).toBeNull();
    expect(screen.getByText('RADIO IQRA BF • Émission')).toBeTruthy();
  });

  it('hors ligne : message honnête et aucune lecture lancée', async () => {
    await renderWithProviders(<Harness />);
    await act(async () => {
      setFakeNetworkState({ isConnected: false, isInternetReachable: false });
    });
    await waitFor(() =>
      expect(screen.getByTestId('mini-player-title')).toHaveTextContent('Hors ligne — Flux indisponible'),
    );
    expect(screen.queryByTestId('mini-live-badge')).toBeNull();
    await fireEvent.press(screen.getByTestId('start-live'));
    expect(fakePlayer.replace).not.toHaveBeenCalled();
  });
});
