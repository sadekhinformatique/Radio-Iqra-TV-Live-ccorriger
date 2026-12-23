import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { LEARNING_STORAGE_KEY, parseLearningState } from '@/learning/storage';

import { resetFakeAudio } from './fakes/expo-audio';
import { resetFakeNetwork } from './fakes/expo-network';
import { FR_SETTINGS, seedSettings } from './test-utils';

beforeEach(async () => {
  await AsyncStorage.clear();
  resetFakeAudio();
  resetFakeNetwork();
  await seedSettings(FR_SETTINGS);
});

describe('écrans du système d’apprentissage', () => {
  it('parcourt bibliothèque → sourate → verset → mémorisation', async () => {
    const router = await renderRouter('app', { initialUrl: '/apprendre' });
    await waitFor(() => expect(screen.getByTestId('screen-learning')).toBeTruthy());
    await waitFor(() => expect(screen.getByTestId('learning-surah-1')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('learning-surah-1'));
    await waitFor(() => expect(router.getPathname()).toBe('/apprendre/sourate/1'));
    await waitFor(() => expect(screen.getByTestId('learning-verse-1')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('learning-verse-1'));
    await waitFor(() => expect(router.getPathname()).toBe('/apprendre/verset/1/1'));
    await waitFor(() => expect(screen.getByTestId('learning-verse-arabic')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('learning-open-memorization'));
    await waitFor(() => expect(router.getPathname()).toBe('/apprendre/memorisation/1/1'));
    await waitFor(() => expect(screen.getByTestId('learning-reveal')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('learning-reveal'));
    await waitFor(() => expect(screen.getByText(/Au nom d'Allah/)).toBeTruthy());
  });

  it('marque un verset comme appris et persiste la progression', async () => {
    await renderRouter('app', { initialUrl: '/apprendre/verset/1/1' });
    await waitFor(() => expect(screen.getByTestId('learning-mark-learned')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('learning-mark-learned'));
    await waitFor(() => expect(screen.getAllByText('Appris').length).toBeGreaterThan(0));

    const raw = await AsyncStorage.getItem(LEARNING_STORAGE_KEY);
    const state = parseLearningState(raw);
    expect(state.verses['001001']?.status).toBe('memorized');
    expect(state.lastPosition).toEqual({ surah: 1, verse: 1 });
    expect(state.streak.count).toBeGreaterThan(0);
  });
});
