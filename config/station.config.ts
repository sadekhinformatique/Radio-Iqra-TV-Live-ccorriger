import { StationConfig } from '../types';

/**
 * ============================================================
 *  CONFIGURATION DE LA STATION
 *  C'est LE seul fichier à modifier pour adapter l'application
 *  à un nouveau client. Tout le reste du code est générique.
 * ============================================================
 */
export const station: StationConfig = {
  // ---------- Identité ----------
  name: 'RADIO IQRA TV',
  shortName: 'IQRA',
  slogan: 'La Voix du Saint Coran',
  description:
    "Station islamique basée au Burkina Faso, dédiée à la diffusion des enseignements authentiques de l'Islam : coran, conférences et programmes de proximité.",
  frequency: '96.1 MHZ',
  location: 'Burkina Faso',

  // ---------- Diffusion ----------
  streamUrl: 'https://a10.asurahosting.com:8170/radio.mp3',
  streamType: 'audio/mpeg',

  // ---------- Logo ----------
  logo: '/logo.png',

  // ---------- Couleurs ----------
  theme: {
    primary: '#0a8f4d',
    accent: '#f0d860',
  },

  // ---------- À propos ----------
  about: {
    title: 'Notre mission',
    text: "Radio Iqra TV diffuse le Saint Coran et les enseignements authentiques de l'Islam, 24 heures sur 24, depuis le Burkina Faso. Une radio de proximité, accessible partout, sur téléphone comme sur ordinateur.",
    highlights: [
      { icon: 'fas fa-tower-broadcast', title: 'Direct', text: 'Une diffusion continue, 24 h/24, sur 96.1 MHZ.' },
      { icon: 'fas fa-book-open', title: 'Coran & enseignements', text: 'Récitations, tafsir et conférences.' },
      { icon: 'fas fa-globe', title: 'Partout', text: 'Écoutez depuis un téléphone, une tablette ou un ordinateur.' },
    ],
  },

  // ---------- Contact ----------
  contact: {},

  // ---------- Réseaux sociaux ----------
  socials: [],

  // ---------- Modules affichés ----------
  features: {
    visualizer: false,
    facts: true,
    schedule: false,
    about: true,
    socials: false,
  },

  // ---------- Grille des programmes ----------
  schedule: [],

  // ---------- Faits de secours (sans IA) ----------
  facts: [
    {
      title: 'Toujours en direct',
      content: 'La station émet 24 h/24 : appuyez sur lecture et laissez-vous porter.',
    },
    {
      title: 'La Voix du Saint Coran',
      content: 'Récitations et enseignements authentiques de l’Islam, en continu.',
    },
    {
      title: '96.1 MHZ',
      content: 'Au Burkina Faso sur 96.1 MHZ, et partout dans le monde depuis votre navigateur.',
    },
  ],

  // ---------- Référencement / onglet navigateur ----------
  seo: {
    title: 'RADIO IQRA TV — La Voix du Saint Coran, 96.1 MHZ',
    description:
      'Écoutez RADIO IQRA TV en direct : le Saint Coran et les enseignements authentiques de l’Islam, 24 h/24, depuis le Burkina Faso.',
  },

  footerNote: 'Diffusion en direct 24 h/24 — 96.1 MHZ',
};
