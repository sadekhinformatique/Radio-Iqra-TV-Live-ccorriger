/**
 * Types partagés par l'application.
 * Toute la personnalisation se fait dans `config/station.config.ts`.
 */

export interface StationTheme {
  /** Couleur principale (boutons, accents forts). */
  primary: string;
  /** Couleur secondaire (dégradés, détails). */
  accent: string;
}

export interface SocialLink {
  /** Libellé accessible (ex. "Facebook"). */
  label: string;
  /** URL complète du profil. */
  url: string;
  /** Classe Font Awesome, ex. "fab fa-facebook-f". */
  icon: string;
}

export interface ScheduleItem {
  day: string;
  time: string;
  title: string;
  host?: string;
}

export interface Highlight {
  /** Classe Font Awesome, ex. "fas fa-book-open". */
  icon: string;
  title: string;
  text: string;
}

export interface StationContact {
  email?: string;
  phone?: string;
  whatsapp?: string;
  address?: string;
}

export interface StationFeatures {
  /** Visualiseur audio (nécessite un flux compatible CORS). */
  visualizer: boolean;
  /** Bloc "Le saviez-vous" (IA si une clé est fournie, sinon faits de secours). */
  facts: boolean;
  schedule: boolean;
  about: boolean;
  socials: boolean;
}

export interface StationConfig {
  name: string;
  /** Initiales affichées si aucun logo n'est fourni. */
  shortName: string;
  slogan: string;
  description: string;
  /** Ex. "98.5 FM" ou "LIVE". */
  frequency: string;
  location: string;
  /** Flux audio (Icecast / Shoutcast / HLS). */
  streamUrl: string;
  /** Type MIME du flux. */
  streamType: string;
  /** Chemin du logo (ex. "/logo.png"), vide = monogramme. */
  logo: string;
  theme: StationTheme;
  about: {
    title: string;
    text: string;
    highlights: Highlight[];
  };
  contact: StationContact;
  socials: SocialLink[];
  features: StationFeatures;
  schedule: ScheduleItem[];
  /** Faits affichés quand l'IA n'est pas disponible. */
  facts: RadioFact[];
  seo: {
    title: string;
    description: string;
  };
  /** Petite ligne de signature en pied de page. */
  footerNote: string;
}

export interface RadioFact {
  title: string;
  content: string;
}
