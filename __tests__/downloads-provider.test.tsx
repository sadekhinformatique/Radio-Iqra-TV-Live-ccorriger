import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import {
  DownloadsProvider,
  useDownloads,
  type DownloadResult,
} from '@/library/DownloadsProvider';
import { DOWNLOADS_STORAGE_KEY } from '@/storage/library';
import {
  rejectFakeDownload,
  resetFakeDownloadFile,
  resolveFakeDownload,
  simulateDownloadProgress,
} from './fakes/download-file';

const INPUT = {
  trackId: '42',
  title: 'Leçon de tafsir',
  artist: 'Cheikh',
  url: 'https://a10.asurahosting.com/api/station/524/ondemand/download/42',
};

beforeEach(async () => {
  await AsyncStorage.clear();
  resetFakeDownloadFile();
});

describe('DownloadsProvider', () => {
  it('télécharge avec la progression réelle puis enregistre l’entrée', async () => {
    const { result } = await renderHook(() => useDownloads(), { wrapper: DownloadsProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    let pending!: Promise<DownloadResult>;
    await act(async () => {
      pending = result.current.download(INPUT);
    });
    expect(result.current.active).toEqual({ trackId: '42', progress: null });

    await act(async () => {
      simulateDownloadProgress(0.5);
    });
    expect(result.current.active?.progress).toBe(0.5);

    await act(async () => {
      resolveFakeDownload(4096);
      expect(await pending).toBe('done');
    });
    expect(result.current.downloads['42']).toMatchObject({
      trackId: '42',
      title: 'Leçon de tafsir',
      size: 4096,
    });
    expect(result.current.totalSize).toBe(4096);
    expect(result.current.active).toBeNull();
    expect(await AsyncStorage.getItem(DOWNLOADS_STORAGE_KEY)).toContain('42');
  });

  it('signale un échec réseau sans entrée ni fichier partiel', async () => {
    const { result } = await renderHook(() => useDownloads(), { wrapper: DownloadsProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    let pending!: Promise<DownloadResult>;
    await act(async () => {
      pending = result.current.download(INPUT);
    });
    await act(async () => {
      rejectFakeDownload();
      expect(await pending).toBe('failed');
    });
    expect(result.current.lastError).toBe('download');
    expect(result.current.downloads).toEqual({});
    expect(result.current.active).toBeNull();
  });

  it('annule une tâche en cours', async () => {
    const { result } = await renderHook(() => useDownloads(), { wrapper: DownloadsProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    let pending!: Promise<DownloadResult>;
    await act(async () => {
      pending = result.current.download(INPUT);
    });
    await act(async () => {
      result.current.cancel();
      expect(await pending).toBe('cancelled');
    });
    expect(result.current.lastError).toBe('cancelled');
    expect(result.current.downloads).toEqual({});
  });

  it('supprime un téléchargement enregistré', async () => {
    const { result } = await renderHook(() => useDownloads(), { wrapper: DownloadsProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    await act(async () => {
      const pending = result.current.download(INPUT);
      resolveFakeDownload(1024);
      expect(await pending).toBe('done');
    });
    expect(result.current.downloads['42']).toBeDefined();

    await act(async () => {
      expect(await result.current.remove('42')).toBe(true);
    });
    expect(result.current.downloads).toEqual({});
    expect(result.current.totalSize).toBe(0);
  });

  it('réconcilie au démarrage : un fichier absent n’est plus listé', async () => {
    await AsyncStorage.setItem(
      DOWNLOADS_STORAGE_KEY,
      JSON.stringify({
        fantome: {
          trackId: 'fantome',
          title: 'Disparu',
          artist: '',
          fileUri: 'file:///documents/emissions/fantome.mp3',
          size: 10,
          downloadedAt: 1,
        },
      }),
    );
    const { result } = await renderHook(() => useDownloads(), { wrapper: DownloadsProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.downloads).toEqual({});
  });
});
