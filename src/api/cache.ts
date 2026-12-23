import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

import { NowPlayingResponseSchema, OnDemandResponseSchema, type NowPlayingResponse } from './contracts';

/** Cache versionné des métadonnées du direct (dernière réponse valide). */
export const NOW_PLAYING_CACHE_KEY = 'iqra.cache.nowplaying.v1';
/** Cache versionné du catalogue on-demand (dernière réponse valide). */
export const ON_DEMAND_CACHE_KEY = 'iqra.cache.ondemand.v1';

const NowPlayingCacheSchema = z.object({
  fetchedAt: z.number().int().nonnegative(),
  payload: NowPlayingResponseSchema,
});

export type NowPlayingCache = z.infer<typeof NowPlayingCacheSchema>;

const OnDemandCacheSchema = z.object({
  fetchedAt: z.number().int().nonnegative(),
  payload: OnDemandResponseSchema,
});

export type OnDemandCache = z.infer<typeof OnDemandCacheSchema>;

/** Relit le cache ; toute donnée absente/corrompue/d'un autre schéma est ignorée. */
export async function loadNowPlayingCache(): Promise<NowPlayingCache | null> {
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(NOW_PLAYING_CACHE_KEY);
  } catch {
    return null;
  }
  if (raw === null || raw.length === 0) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
  const result = NowPlayingCacheSchema.safeParse(parsed);
  return result.success ? result.data : null;
}

/** Enregistre la dernière réponse valide (peut rejeter si le stockage est plein). */
export async function saveNowPlayingCache(
  payload: NowPlayingResponse,
  fetchedAt: number = Date.now(),
): Promise<void> {
  await AsyncStorage.setItem(NOW_PLAYING_CACHE_KEY, JSON.stringify({ fetchedAt, payload }));
}

/** Relit le cache du catalogue ; toute donnée absente/corrompue est ignorée. */
export async function loadOnDemandCache(): Promise<OnDemandCache | null> {
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(ON_DEMAND_CACHE_KEY);
  } catch {
    return null;
  }
  if (raw === null || raw.length === 0) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
  const result = OnDemandCacheSchema.safeParse(parsed);
  return result.success ? result.data : null;
}

/** Enregistre le catalogue validé (peut rejeter si le stockage est plein). */
export async function saveOnDemandCache(
  payload: OnDemandCache['payload'],
  fetchedAt: number = Date.now(),
): Promise<void> {
  await AsyncStorage.setItem(ON_DEMAND_CACHE_KEY, JSON.stringify({ fetchedAt, payload }));
}

/** Supprime le cache du catalogue (peut rejeter si le stockage est indisponible). */
export async function clearOnDemandCache(): Promise<void> {
  await AsyncStorage.removeItem(ON_DEMAND_CACHE_KEY);
}
