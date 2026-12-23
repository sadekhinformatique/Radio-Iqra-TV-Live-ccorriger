import AsyncStorage from '@react-native-async-storage/async-storage';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook, waitFor } from '@testing-library/react-native';

import {
  loadOnDemandCache,
  ON_DEMAND_CACHE_KEY,
  saveOnDemandCache,
} from '@/api/cache';
import { OnDemandResponseSchema } from '@/api/contracts';
import { useOnDemandCatalog } from '@/api/useOnDemandCatalog';

import { resetFakeNetwork, setFakeNetworkState } from './fakes/expo-network';

function evidenceOnDemand() {
  const raw = JSON.parse(
    readFileSync(path.resolve(__dirname, '..', 'docs', 'evidence', 'ondemand-524.json'), 'utf8'),
  ) as unknown;
  return OnDemandResponseSchema.parse(raw);
}

function jsonResponse(payload: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  } as unknown as Response;
}

const fetchMock = jest.fn<typeof fetch>();

beforeEach(async () => {
  await AsyncStorage.clear();
  fetchMock.mockReset();
  global.fetch = fetchMock;
  resetFakeNetwork();
});

describe('cache du catalogue on-demand', () => {
  it('enregistre puis relit le catalogue validé avec son horodatage', async () => {
    const payload = evidenceOnDemand();
    await saveOnDemandCache(payload, 1_700_000_000_000);
    const cached = await loadOnDemandCache();
    expect(cached?.fetchedAt).toBe(1_700_000_000_000);
    expect(cached?.payload).toHaveLength(10);
  });

  it('ignore un cache corrompu ou hors contrat', async () => {
    await AsyncStorage.setItem(ON_DEMAND_CACHE_KEY, '{pas du json');
    expect(await loadOnDemandCache()).toBeNull();

    await AsyncStorage.setItem(
      ON_DEMAND_CACHE_KEY,
      JSON.stringify({ fetchedAt: 1, payload: [{ track_id: '' }] }),
    );
    expect(await loadOnDemandCache()).toBeNull();
  });
});

describe('useOnDemandCatalog', () => {
  it('charge le catalogue réel et l’enregistre en cache', async () => {
    fetchMock.mockResolvedValue(jsonResponse(evidenceOnDemand()));
    const { result } = await renderHook(() => useOnDemandCatalog());

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.items).toHaveLength(10);
    expect(result.current.fromCache).toBe(false);
    expect(result.current.updatedAt).not.toBeNull();
    expect(await loadOnDemandCache()).not.toBeNull();
  });

  it('signale une erreur sans inventer d’éléments', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    const { result } = await renderHook(() => useOnDemandCatalog());

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.items).toEqual([]);
  });

  it('hors ligne : aucun appel réseau et statut honnête', async () => {
    setFakeNetworkState({ isConnected: false, isInternetReachable: false });
    const { result } = await renderHook(() => useOnDemandCatalog());

    await waitFor(() => expect(result.current.status).toBe('offline'));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.items).toEqual([]);
  });

  it('sert le cache quand le réseau échoue ensuite', async () => {
    const payload = evidenceOnDemand();
    await saveOnDemandCache(payload, 42);
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    const { result } = await renderHook(() => useOnDemandCatalog());
    await waitFor(() => expect(result.current.items).toHaveLength(10));
    await waitFor(() => expect(result.current.status).toBe('stale'));
    expect(result.current.updatedAt).toBe(42);
    expect(result.current.fromCache).toBe(true);
  });
});
