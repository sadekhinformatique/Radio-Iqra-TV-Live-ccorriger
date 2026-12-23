/**
 * Contrats de données RADIO IQRA BF — dérivés exclusivement des réponses réelles
 * AzuraCast capturées le 22/12/2026 dans docs/evidence/ (preuves brutes conservées).
 *
 * Source de vérité de l'application (déplacée depuis docs/contracts en phase 2).
 * Validés par __tests__/api-contracts.test.ts — ne modifier les schémas qu'après
 * revalidation sur une réponse réelle de la station 524.
 */
import { z } from 'zod';

/** URL HTTP(S) absolue. */
const HttpUrlSchema = z.url({ protocol: /^https?$/ });

/** Certains champs `art` peuvent être absents ou vides dans les métadonnées de morceau. */
const ArtUrlSchema = z.union([HttpUrlSchema, z.literal('')]);

const ListenerCountsSchema = z.object({
  total: z.number().int().nonnegative(),
  unique: z.number().int().nonnegative(),
  current: z.number().int().nonnegative(),
});

/** Métadonnées de morceau / d'émission renvoyées par l'API. */
export const SongSchema = z.object({
  id: z.string(),
  art: ArtUrlSchema,
  custom_fields: z.array(z.unknown()),
  text: z.string(),
  artist: z.string(),
  title: z.string(),
  album: z.string(),
  genre: z.string(),
  isrc: z.string(),
  lyrics: z.string(),
});

export type Song = z.infer<typeof SongSchema>;

const StationMountSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  url: HttpUrlSchema,
  bitrate: z.number().int().nonnegative(),
  format: z.string(),
  listeners: ListenerCountsSchema,
  path: z.string(),
  is_default: z.boolean(),
});

const StationSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  shortcode: z.string(),
  description: z.string(),
  frontend: z.string(),
  backend: z.string(),
  timezone: z.string(),
  listen_url: HttpUrlSchema,
  url: z.string(),
  public_player_url: HttpUrlSchema,
  playlist_pls_url: HttpUrlSchema,
  playlist_m3u_url: HttpUrlSchema,
  is_public: z.boolean(),
  requests_enabled: z.boolean(),
  mounts: z.array(StationMountSchema),
  remotes: z.array(z.unknown()),
  hls_enabled: z.boolean(),
  hls_is_default: z.boolean(),
  hls_url: HttpUrlSchema,
  hls_listeners: z.number().int().nonnegative(),
});

export type Station = z.infer<typeof StationSchema>;

const LiveSchema = z.object({
  is_live: z.boolean(),
  streamer_name: z.string(),
  broadcast_start: z.number().int().nonnegative(),
  art: HttpUrlSchema.nullable(),
});

/**
 * Champs communs à `now_playing`, `playing_next` et `song_history`.
 * `duration === 0` est observé pour un flux live (valeur inconnue côté API).
 */
const SongPlayBaseSchema = z.object({
  played_at: z.number().int().nonnegative(),
  duration: z.number().nonnegative(),
  playlist: z.string(),
  playlist_chain: z.unknown().nullable(),
  playlist_source: z.string().nullable(),
  is_request: z.boolean(),
  song: SongSchema,
});

const CurrentSongPlaySchema = SongPlayBaseSchema.extend({
  sh_id: z.number().int().nonnegative(),
  streamer: z.string(),
  elapsed: z.number().int().nonnegative(),
  remaining: z.number().int().nonnegative(),
});

export type CurrentSongPlay = z.infer<typeof CurrentSongPlaySchema>;

const NextSongPlaySchema = SongPlayBaseSchema.extend({
  cued_at: z.number().int().nonnegative(),
});

export type NextSongPlay = z.infer<typeof NextSongPlaySchema>;

const HistorySongPlaySchema = SongPlayBaseSchema.extend({
  sh_id: z.number().int().nonnegative(),
  streamer: z.string(),
});

export type HistorySongPlay = z.infer<typeof HistorySongPlaySchema>;

/** Réponse brute de `GET /api/nowplaying/524`. */
export const NowPlayingResponseSchema = z.object({
  station: StationSchema,
  listeners: ListenerCountsSchema,
  live: LiveSchema,
  now_playing: CurrentSongPlaySchema,
  playing_next: NextSongPlaySchema,
  song_history: z.array(HistorySongPlaySchema),
  is_online: z.boolean(),
  cache: z.unknown().nullable(),
});

export type NowPlayingResponse = z.infer<typeof NowPlayingResponseSchema>;

/**
 * Élément réel de `GET /api/ondemand/524`.
 * L'API réelle n'expose ni durée, ni date de publication, ni nombre d'écoutes :
 * aucun de ces champs n'est ajouté au schéma.
 */
export const OnDemandItemSchema = z.object({
  track_id: z.string().min(1),
  /** Chemin relatif observé : `/api/station/524/ondemand/download/<track_id>`. */
  download_url: z.string().min(1),
  media: SongSchema,
});

export type OnDemandItem = z.infer<typeof OnDemandItemSchema>;

/** Réponse brute de `GET /api/ondemand/524` : tableau direct, sans enveloppe. */
export const OnDemandResponseSchema = z.array(OnDemandItemSchema);

export type OnDemandResponse = z.infer<typeof OnDemandResponseSchema>;

/** Nettoie le libellé affichable sans mutiler la donnée source. */
export function displayTitle(song: Pick<Song, 'title' | 'text'>): string {
  const title = song.title.trim();
  if (title.length > 0) return title;
  return song.text.trim();
}

/**
 * Résout une URL relative de l'API contre l'origine du serveur (ex. `https://a10.asurahosting.com`).
 * Retourne `null` pour une entrée vide ou non résolvable.
 */
export function resolveApiUrl(value: string, baseUrl: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  try {
    const resolved = new URL(trimmed, baseUrl);
    if (resolved.protocol !== 'https:' && resolved.protocol !== 'http:') return null;
    return resolved.toString();
  } catch {
    return null;
  }
}
