import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { OnDemandResponseSchema, displayTitle, type OnDemandItem } from '@/api/contracts';

import { fakePlayer, resetFakeAudio } from './fakes/expo-audio';
import { resetFakeDownloadFile, resolveFakeDownload } from './fakes/download-file';
import { resetFakeNetwork } from './fakes/expo-network';
import { FR_SETTINGS, seedSettings } from './test-utils';

function firstEvidenceItem(): OnDemandItem {
  const raw = JSON.parse(
    readFileSync(path.resolve(__dirname, '..', 'docs', 'evidence', 'ondemand-524.json'), 'utf8'),
  ) as unknown;
  const first = OnDemandResponseSchema.parse(raw)[0];
  if (!first) throw new Error('Preuve on-demand vide.');
  return first;
}

const FIRST = firstEvidenceItem();
const FIRST_TITLE = displayTitle(FIRST.media);

beforeEach(async () => {
  await AsyncStorage.clear();
  resetFakeAudio();
  resetFakeNetwork();
  resetFakeDownloadFile();
  await seedSettings(FR_SETTINGS);
});

describe('écrans Émissions (06–09) avec les données réelles', () => {
  it('affiche le catalogue réel et ouvre le détail avec lecture réelle', async () => {
    const router = await renderRouter('app', { initialUrl: '/emissions' });
    await waitFor(() => expect(screen.getByTestId(`catalog-item-${FIRST.track_id}`)).toBeTruthy());
    expect(screen.getByText(FIRST_TITLE)).toBeTruthy();
    expect(screen.getByText('10 émissions')).toBeTruthy();

    await fireEvent.press(screen.getByTestId(`catalog-item-${FIRST.track_id}-open`));
    await waitFor(() =>
      expect(router.getPathname()).toBe(`/emissions/${FIRST.track_id}`),
    );
    expect(screen.getByTestId('screen-emission-detail')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('detail-play'));
    await waitFor(() => expect(fakePlayer.play).toHaveBeenCalled());
    expect(fakePlayer.replace).toHaveBeenCalledWith({
      uri: `https://a10.asurahosting.com${FIRST.download_url}`,
    });
  });

  it('recherche localement, affiche l’absence de résultat et mémorise le terme', async () => {
    const router = await renderRouter('app', { initialUrl: '/emissions' });
    await waitFor(() => expect(screen.getByTestId('catalog-search')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('catalog-search'));
    await waitFor(() => expect(router.getPathname()).toBe('/emissions/recherche'));

    await fireEvent.changeText(screen.getByTestId('search-input'), FIRST_TITLE);
    await waitFor(() =>
      expect(screen.getByTestId(`search-item-${FIRST.track_id}`)).toBeTruthy(),
    );
    await fireEvent(screen.getByTestId('search-input'), 'submitEditing');
    await fireEvent.changeText(screen.getByTestId('search-input'), 'zzz-introuvable');
    await waitFor(() => expect(screen.getByTestId('search-no-results')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('search-clear'));
    await waitFor(() => expect(screen.getByText(FIRST_TITLE)).toBeTruthy());
  });

  it('favori et téléchargement se retrouvent dans la bibliothèque', async () => {
    await renderRouter('app', { initialUrl: '/emissions' });
    await waitFor(() => expect(screen.getByTestId(`catalog-item-${FIRST.track_id}`)).toBeTruthy());

    await fireEvent.press(screen.getByTestId(`catalog-item-${FIRST.track_id}-favorite`));
    await waitFor(() =>
      expect(screen.getByTestId(`catalog-item-${FIRST.track_id}-favorite`)).toHaveProp(
        'accessibilityState',
        expect.objectContaining({ selected: true }),
      ),
    );

    await fireEvent.press(screen.getByTestId(`catalog-item-${FIRST.track_id}-open`));
    await waitFor(() => expect(screen.getByTestId('detail-download')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('detail-download'));
    await act(async () => {
      resolveFakeDownload(2048);
    });
    await waitFor(() => expect(screen.getByTestId('detail-delete-download')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('detail-header-back'));
    await waitFor(() => expect(screen.getByTestId('catalog-favorites')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('catalog-favorites'));
    await waitFor(() => expect(screen.getByTestId('screen-library')).toBeTruthy());

    expect(screen.getByTestId(`library-favorite-${FIRST.track_id}`)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('library-tabs-offline'));
    await waitFor(() =>
      expect(screen.getByTestId(`library-offline-${FIRST.track_id}`)).toBeTruthy(),
    );
    expect(screen.getAllByText(/2 Ko/).length).toBeGreaterThan(0);
  });
});
