import { radioIqraBf } from './radio-iqra-bf';
import type { StationConfig } from './types';

export type {
  ContactInfo,
  PrayerMadhabName,
  PrayerMethodName,
  StationAssets,
  StationConfig,
  StreamConfig,
  StreamKind,
} from './types';

export { radioIqraBf } from './radio-iqra-bf';

/** Station active de l'application. Un seul point de vérité pour toutes les URLs et constantes station. */
export const activeStation: StationConfig = radioIqraBf;

export function nowPlayingEndpoint(station: StationConfig = activeStation): string {
  return `${station.apiBaseUrl}/api/nowplaying/${station.apiStationId}`;
}

export function onDemandEndpoint(station: StationConfig = activeStation): string {
  // Chemin public actuel de l'API AzuraCast (l'ancien /api/ondemand/524 répond 405 depuis le 22/12/2026).
  return `${station.apiBaseUrl}/api/station/${station.apiStationId}/ondemand`;
}

export function stationOrigin(station: StationConfig = activeStation): string {
  return new URL(station.apiBaseUrl).origin;
}

/**
 * N'accepte que les URLs HTTPS servies par l'hôte de l'API de la station
 * (API, téléchargements on-demand, flux HLS et MP3). Tout autre hôte ou schéma est refusé.
 */
export function isAllowedMediaUrl(
  candidate: string,
  station: StationConfig = activeStation,
): boolean {
  let url: URL;
  let stationHost: string;
  try {
    url = new URL(candidate);
    stationHost = new URL(station.apiBaseUrl).hostname.toLowerCase();
  } catch {
    return false;
  }
  if (url.protocol !== 'https:') return false;
  return url.hostname.toLowerCase() === stationHost;
}
