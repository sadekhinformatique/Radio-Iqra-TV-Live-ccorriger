import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

/** Clés AsyncStorage versionnées de la bibliothèque locale. */
export const FAVORITES_STORAGE_KEY = 'iqra.favorites.v1';
export const RECENT_SEARCHES_STORAGE_KEY = 'iqra.recentSearches.v1';
export const DOWNLOADS_STORAGE_KEY = 'iqra.downloads.v1';

export const MAX_RECENT_SEARCHES = 8;

export const DownloadEntrySchema = z.object({
  trackId: z.string().min(1),
  title: z.string(),
  artist: z.string(),
  fileUri: z.string().min(1),
  size: z.number().int().nonnegative(),
  downloadedAt: z.number().int().nonnegative(),
});

export type DownloadEntry = z.infer<typeof DownloadEntrySchema>;
export type DownloadsIndex = Record<string, DownloadEntry>;

const DownloadsIndexSchema = z.record(z.string(), DownloadEntrySchema);

function dedupe(values: readonly string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter((value) => value.length > 0))];
}

function parseStringArray(raw: string | null, limit?: number): string[] {
  if (raw === null || raw.length === 0) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const values = dedupe(parsed.filter((value): value is string => typeof value === 'string'));
    return limit === undefined ? values : values.slice(0, limit);
  } catch {
    return [];
  }
}

/** Favoris tolérants : seules les chaînes non vides sont conservées, dédupliquées. */
export function parseFavorites(raw: string | null): string[] {
  return parseStringArray(raw);
}

export async function loadFavorites(): Promise<string[]> {
  return parseFavorites(await AsyncStorage.getItem(FAVORITES_STORAGE_KEY));
}

export async function saveFavorites(ids: readonly string[]): Promise<void> {
  await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(dedupe(ids)));
}

export function parseRecentSearches(raw: string | null): string[] {
  return parseStringArray(raw, MAX_RECENT_SEARCHES);
}

export async function loadRecentSearches(): Promise<string[]> {
  return parseRecentSearches(await AsyncStorage.getItem(RECENT_SEARCHES_STORAGE_KEY));
}

export async function saveRecentSearches(terms: readonly string[]): Promise<void> {
  await AsyncStorage.setItem(
    RECENT_SEARCHES_STORAGE_KEY,
    JSON.stringify(dedupe(terms).slice(0, MAX_RECENT_SEARCHES)),
  );
}

/** Ajoute un terme en tête, sans doublon, borné à MAX_RECENT_SEARCHES. */
export function addRecentSearch(current: readonly string[], term: string): string[] {
  const clean = term.trim();
  if (clean.length === 0) return [...current];
  return [clean, ...current.filter((item) => item !== clean)].slice(0, MAX_RECENT_SEARCHES);
}

export function parseDownloadsIndex(raw: string | null): DownloadsIndex {
  if (raw === null || raw.length === 0) return {};
  try {
    const result = DownloadsIndexSchema.safeParse(JSON.parse(raw) as unknown);
    return result.success ? result.data : {};
  } catch {
    return {};
  }
}

export async function loadDownloadsIndex(): Promise<DownloadsIndex> {
  return parseDownloadsIndex(await AsyncStorage.getItem(DOWNLOADS_STORAGE_KEY));
}

export async function saveDownloadsIndex(index: DownloadsIndex): Promise<void> {
  await AsyncStorage.setItem(DOWNLOADS_STORAGE_KEY, JSON.stringify(index));
}

/** Retire les entrées dont le fichier n'existe plus sur l'appareil. */
export function pruneDownloadsIndex(
  index: DownloadsIndex,
  fileExists: (fileUri: string) => boolean,
): DownloadsIndex {
  const next: DownloadsIndex = {};
  for (const [trackId, entry] of Object.entries(index)) {
    if (fileExists(entry.fileUri)) next[trackId] = entry;
  }
  return next;
}
