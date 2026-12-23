import { readFileSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { ApiError, fetchJson } from '@/api/client';
import { fetchNowPlaying, fetchOnDemand } from '@/api/stationApi';

function evidence(name: string): unknown {
  return JSON.parse(readFileSync(path.resolve(__dirname, '..', 'docs', 'evidence', name), 'utf8')) as unknown;
}

function jsonResponse(payload: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  } as unknown as Response;
}

const fetchMock = jest.fn<typeof fetch>();
const NOWPLAYING_URL = 'https://a10.asurahosting.com/api/nowplaying/524';

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
});

afterEach(() => {
  jest.useRealTimers();
});

describe('client API — erreurs typées et délai maximal', () => {
  it('refuse une URL non HTTPS sans appeler le réseau', async () => {
    await expect(fetchJson('http://a10.asurahosting.com/api/nowplaying/524')).rejects.toMatchObject({
      kind: 'invalid-url',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('signale une réponse HTTP en erreur avec son statut', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 503));
    const error = await fetchJson(NOWPLAYING_URL).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ kind: 'http', status: 503 });
  });

  it('signale un JSON invalide', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    } as unknown as Response);
    await expect(fetchJson(NOWPLAYING_URL)).rejects.toMatchObject({ kind: 'invalid-payload' });
  });

  it('signale une panne réseau', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(fetchJson(NOWPLAYING_URL)).rejects.toMatchObject({ kind: 'network' });
  });

  it('annule la requête après le délai maximal', async () => {
    fetchMock.mockImplementation(
      (_url: unknown, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    await expect(fetchJson(NOWPLAYING_URL, { timeoutMs: 20 })).rejects.toMatchObject({
      kind: 'timeout',
    });
  });

  it('respecte une annulation fournie par l’appelant', async () => {
    const controller = new AbortController();
    fetchMock.mockImplementation(
      (_url: unknown, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          const signal = init?.signal;
          if (signal?.aborted) reject(new Error('aborted'));
          signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    controller.abort();
    await expect(fetchJson(NOWPLAYING_URL, { signal: controller.signal })).rejects.toMatchObject({
      kind: 'aborted',
    });
  });
});

describe('API station — validation Zod des réponses réelles', () => {
  it('valide le direct réel (station 524) et ne transmet que le payload validé', async () => {
    fetchMock.mockResolvedValue(jsonResponse(evidence('nowplaying-524.json')));
    const nowPlaying = await fetchNowPlaying();
    expect(fetchMock).toHaveBeenCalledWith(
      NOWPLAYING_URL,
      expect.objectContaining({ headers: { Accept: 'application/json' } }),
    );
    expect(nowPlaying.station.id).toBe(524);
    expect(nowPlaying.station.name).toBe('RADIO IQRA BF');
    expect(nowPlaying.now_playing.song.title.length).toBeGreaterThan(0);
  });

  it('valide le catalogue on-demand réel (10 éléments)', async () => {
    fetchMock.mockResolvedValue(jsonResponse(evidence('ondemand-524.json')));
    const catalog = await fetchOnDemand();
    expect(catalog).toHaveLength(10);
    expect(catalog[0]?.download_url.startsWith('/api/station/524/ondemand/download/')).toBe(true);
  });

  it('rejette un direct hors contrat plutôt que de l’afficher', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ station: { id: 524 } }));
    await expect(fetchNowPlaying()).rejects.toMatchObject({ kind: 'invalid-payload' });
  });

  it('rejette un catalogue hors contrat', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ items: [] }));
    await expect(fetchOnDemand()).rejects.toMatchObject({ kind: 'invalid-payload' });
  });
});
