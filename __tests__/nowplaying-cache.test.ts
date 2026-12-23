import AsyncStorage from '@react-native-async-storage/async-storage';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import {
  loadNowPlayingCache,
  NOW_PLAYING_CACHE_KEY,
  saveNowPlayingCache,
} from '@/api/cache';
import { NowPlayingResponseSchema } from '@/api/contracts';
import { formatClock } from '@/utils/format';

function evidenceNowPlaying() {
  const raw = JSON.parse(
    readFileSync(path.resolve(__dirname, '..', 'docs', 'evidence', 'nowplaying-524.json'), 'utf8'),
  ) as unknown;
  return NowPlayingResponseSchema.parse(raw);
}

describe('cache local des métadonnées du direct', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('enregistre puis relit la dernière réponse valide avec son horodatage', async () => {
    const payload = evidenceNowPlaying();
    await saveNowPlayingCache(payload, 1_700_000_000_000);
    const cached = await loadNowPlayingCache();
    expect(cached).not.toBeNull();
    expect(cached?.fetchedAt).toBe(1_700_000_000_000);
    expect(cached?.payload.station.id).toBe(524);
  });

  it('ignore un cache absent, du JSON corrompu ou un schéma étranger', async () => {
    expect(await loadNowPlayingCache()).toBeNull();

    await AsyncStorage.setItem(NOW_PLAYING_CACHE_KEY, '{pas du json');
    expect(await loadNowPlayingCache()).toBeNull();

    await AsyncStorage.setItem(
      NOW_PLAYING_CACHE_KEY,
      JSON.stringify({ fetchedAt: 1, payload: { station: null } }),
    );
    expect(await loadNowPlayingCache()).toBeNull();

    await AsyncStorage.setItem(
      NOW_PLAYING_CACHE_KEY,
      JSON.stringify({ fetchedAt: -1, payload: evidenceNowPlaying() }),
    );
    expect(await loadNowPlayingCache()).toBeNull();
  });

  it('propage un échec d’écriture (stockage plein)', async () => {
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('quota dépassé'));
    await expect(saveNowPlayingCache(evidenceNowPlaying())).rejects.toThrow('quota dépassé');
  });
});

describe('formatage de l’heure locale', () => {
  it('produit HH:mm sans dépendre d’ICU', () => {
    expect(formatClock(new Date(2026, 11, 22, 9, 5))).toBe('09:05');
    expect(formatClock(new Date(2026, 0, 1, 23, 59))).toBe('23:59');
  });

  it('gère une valeur invalide sans planter', () => {
    expect(formatClock(Number.NaN)).toBe('--:--');
  });
});
