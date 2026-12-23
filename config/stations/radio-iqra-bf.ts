import type { StationConfig } from './types';

/**
 * Configuration de RADIO IQRA BF — station AzuraCast n° 524.
 *
 * Toutes les valeurs réseau proviennent des réponses réelles capturées le 22/12/2026
 * dans `docs/evidence/` :
 *   - nowplaying-524.json : station.id=524, name="RADIO IQRA BF", shortcode="radio_iqra_bf",
 *     listen_url=https://a10.asurahosting.com:8170/radio.mp3,
 *     hls_url=https://a10.asurahosting.com/hls/radio_iqra_bf/live.m3u8, hls_is_default=true ;
 *   - ondemand-524.json : download_url relatif `/api/station/524/ondemand/download/<track_id>`.
 *
 * Le domaine `radioiqraburkina.com` (station.url / icy-url) est en NXDOMAIN : il n'est pas repris.
 * Aucun secret, aucune clé d'API (l'API station est publique).
 */
export const radioIqraBf: StationConfig = {
  key: 'radio-iqra-bf',
  apiStationId: 524,
  apiBaseUrl: 'https://a10.asurahosting.com',
  shortcode: 'radio_iqra_bf',
  name: 'RADIO IQRA BF',
  streams: {
    hls: 'https://a10.asurahosting.com/hls/radio_iqra_bf/live.m3u8',
    mp3: 'https://a10.asurahosting.com:8170/radio.mp3',
    preferred: 'hls',
    fallback: 'mp3',
  },
  // Page publique officielle fournie par la radio (l'ancien domaine radioiqraburkina.com est mort).
  websiteUrl: 'https://a10.asurahosting.com/public/radio_iqra_bf',
  qibla: {
    // Coordonnées géographiques de la Kaaba (Makkah) — repère géodésique public.
    kaabaLat: 21.4225,
    kaabaLng: 39.8262,
  },
  prayer: {
    timezone: 'Africa/Ouagadougou',
    // Valeurs provisoires : à valider par la radio (BLOCAGES B-07). L'utilisateur peut les changer.
    defaultMethod: 'MuslimWorldLeague',
    defaultMadhab: 'shafi',
    allowMethodChoice: true,
  },
  assets: {
    // Logos officiels non fournis (B-03) : repli sur le mot-symbole typographique.
    logoLight: null,
    logoDark: null,
  },
  contact: {
    // Coordonnées officielles non fournies (B-04) : lignes masquées sur l'écran Contact.
    email: null,
    phone: null,
    address: null,
  },
  privacyPolicyUrl: null, // Document non fourni (B-08).
};

/** Origine HTTPS autorisée pour les médias et l'API (contrôle d'hôte). */
export function stationOrigin(station: StationConfig): string {
  return new URL(station.apiBaseUrl).origin;
}

export function nowPlayingEndpoint(station: StationConfig): string {
  return `${station.apiBaseUrl}/api/nowplaying/${station.apiStationId}`;
}

export function onDemandEndpoint(station: StationConfig): string {
  // Chemin public actuel de l'API AzuraCast (l'ancien /api/ondemand/524 répond 405 depuis le 22/12/2026).
  return `${station.apiBaseUrl}/api/station/${station.apiStationId}/ondemand`;
}
