/** Types de configuration d'une station de radio (isole tout contenu propre à une station). */

export const PRAYER_METHOD_NAMES = [
  'MuslimWorldLeague',
  'Egyptian',
  'Karachi',
  'UmmAlQura',
  'Dubai',
  'MoonsightingCommittee',
  'NorthAmerica',
  'Kuwait',
  'Qatar',
  'Singapore',
  'Turkey',
  'Tehran',
  'Other',
] as const;

export type PrayerMethodName = (typeof PRAYER_METHOD_NAMES)[number];

export const PRAYER_MADHAB_NAMES = ['shafi', 'hanafi'] as const;

export type PrayerMadhabName = (typeof PRAYER_MADHAB_NAMES)[number];

export type StreamKind = 'hls' | 'mp3';

export interface StreamConfig {
  /** Flux HLS adaptatif (m3u8). */
  hls: string;
  /** Flux Icecast MP3 de secours. */
  mp3: string;
  /** Flux tenté en premier. */
  preferred: StreamKind;
  /** Flux de repli automatique si le flux préféré échoue. */
  fallback: StreamKind;
}

export interface PrayerDefaults {
  /** Fuseau IANA de la zone de diffusion. */
  timezone: string;
  /** Méthode proposée par défaut — provisoire tant que la radio ne l'a pas validée (BLOCAGES B-07). */
  defaultMethod: PrayerMethodName;
  /** École (madhab) proposée par défaut — provisoire (B-07). */
  defaultMadhab: PrayerMadhabName;
  allowMethodChoice: boolean;
}

export interface ContactInfo {
  email: string | null;
  phone: string | null;
  address: string | null;
}

export interface StationAssets {
  logoLight: string | null;
  logoDark: string | null;
}

export interface StationConfig {
  key: string;
  /** Identifiant numérique AzuraCast de la station. */
  apiStationId: number;
  /** Origine HTTPS de l'API (sans slash final). */
  apiBaseUrl: string;
  shortcode: string;
  name: string;
  streams: StreamConfig;
  /** Site officiel — `null` si le domaine ne répond pas (B-10). */
  websiteUrl: string | null;
  qibla: { kaabaLat: number; kaabaLng: number };
  prayer: PrayerDefaults;
  assets: StationAssets;
  contact: ContactInfo;
  privacyPolicyUrl: string | null;
}
