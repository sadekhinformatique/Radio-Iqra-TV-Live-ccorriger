import { nowPlayingEndpoint, onDemandEndpoint } from '../../config/stations';

import { ApiError, fetchJson, type FetchJsonOptions } from './client';
import {
  NowPlayingResponseSchema,
  OnDemandResponseSchema,
  type NowPlayingResponse,
  type OnDemandResponse,
} from './contracts';

/** Métadonnées du direct, validées par Zod avant tout affichage. */
export async function fetchNowPlaying(options?: FetchJsonOptions): Promise<NowPlayingResponse> {
  const payload = await fetchJson(nowPlayingEndpoint(), options);
  const parsed = NowPlayingResponseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiError(
      'invalid-payload',
      `Réponse du direct invalide (${parsed.error.issues.length} champ(s) en écart).`,
    );
  }
  return parsed.data;
}

/** Catalogue on-demand, validé par Zod. */
export async function fetchOnDemand(options?: FetchJsonOptions): Promise<OnDemandResponse> {
  const payload = await fetchJson(onDemandEndpoint(), options);
  const parsed = OnDemandResponseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiError(
      'invalid-payload',
      `Catalogue invalide (${parsed.error.issues.length} champ(s) en écart).`,
    );
  }
  return parsed.data;
}
