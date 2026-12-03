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
  name: 'NOM DE LA RADIO',
  shortName: 'NR',
  slogan: 'La radio qui vous ressemble',
  description:
    "Décrivez ici la station en une ou deux phrases : sa ligne éditoriale, son public, sa région. Ce texte s'affiche sous le nom de la radio.",
  frequency: 'LIVE',
  location: 'Votre ville',

  // ---------- Diffusion ----------
  streamUrl: 'https://exemple.com/radio.mp3',
  streamType: 'audio/mpeg',

  // ---------- Logo ----------
  // Placez le fichier dans /public (ex. public/logo.png) puis indiquez "/logo.png".
  // Laissez vide pour afficher un monogramme à partir de `shortName`.
  logo: '',

  // ---------- Couleurs ----------
  theme: {
    primary: '#6366f1',
    accent: '#22d3ee',
  },

  // ---------- À propos ----------
  about: {
    title: 'Notre mission',
    text: "Racontez l'histoire de la radio, ses valeurs et ce qui la rend unique. Deux à trois phrases suffisent.",
    highlights: [
      { icon: 'fas fa-tower-broadcast', title: 'Direct', text: 'Une programmation continue, 24 h/24.' },
      { icon: 'fas fa-microphone-lines', title: 'Proximité', text: 'Des animateurs et des voix de la région.' },
      { icon: 'fas fa-circle-info', title: 'Information', text: 'Actualité locale, culture et services.' },
    ],
  },

  // ---------- Contact ----------
  contact: {
    email: 'contact@exemple.com',
    phone: '',
    whatsapp: '',
    address: '',
  },

  // ---------- Réseaux sociaux ----------
  socials: [
    { label: 'Facebook', url: '#', icon: 'fab fa-facebook-f' },
    { label: 'Instagram', url: '#', icon: 'fab fa-instagram' },
    { label: 'YouTube', url: '#', icon: 'fab fa-youtube' },
    { label: 'WhatsApp', url: '#', icon: 'fab fa-whatsapp' },
  ],

  // ---------- Modules affichés ----------
  features: {
    visualizer: true,
    facts: true,
    schedule: true,
    about: true,
    socials: true,
  },

  // ---------- Grille des programmes (exemples à remplacer) ----------
  schedule: [
    { day: 'Lundi – Vendredi', time: '06:00', title: 'Réveil matinal', host: 'La rédaction' },
    { day: 'Lundi – Vendredi', time: '12:00', title: 'Journal de la mi-journée', host: 'Rédaction' },
    { day: 'Samedi', time: '16:00', title: 'Musique & dédicaces', host: 'Animation' },
    { day: 'Dimanche', time: '09:00', title: 'Grande émission du dimanche', host: 'Animation' },
  ],

  // ---------- Faits de secours (sans IA) ----------
  facts: [
    {
      title: 'Toujours en direct',
      content: 'La station émet 24 h/24 : appuyez sur lecture et laissez-vous porter.',
    },
    {
      title: 'Une radio de proximité',
      content: 'Des programmes pensés pour la région, ses habitants et ses talents.',
    },
    {
      title: 'Disponible partout',
      content: 'Écoutez depuis un téléphone, une tablette ou un ordinateur, sans installer d’application.',
    },
  ],

  // ---------- Référencement / onglet navigateur ----------
  seo: {
    title: 'NOM DE LA RADIO — Écoutez en direct',
    description: 'Écoutez NOM DE LA RADIO en direct depuis votre navigateur, où que vous soyez.',
  },

  footerNote: 'Diffusion en direct 24 h/24',
};
