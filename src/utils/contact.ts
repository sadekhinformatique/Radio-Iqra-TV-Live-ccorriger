import type { ContactInfo } from '../../config/stations/types';

/** Moyen de contact réellement fourni par la station. */
export interface ContactChannel {
  kind: 'email' | 'phone';
  value: string;
}

/**
 * Ne retourne que les coordonnées renseignées : une valeur absente n'apparaît
 * jamais dans l'interface (aucune ligne vide cliquable).
 */
export function contactChannels(contact: ContactInfo): ContactChannel[] {
  const channels: ContactChannel[] = [];
  const email = contact.email?.trim() ?? '';
  if (email.length > 0) channels.push({ kind: 'email', value: email });
  const phone = contact.phone?.trim() ?? '';
  if (phone.length > 0) channels.push({ kind: 'phone', value: phone });
  return channels;
}

/** URL d'action système pour un moyen de contact (mailto / tel). */
export function contactActionUrl(channel: ContactChannel): string {
  if (channel.kind === 'email') return `mailto:${channel.value}`;
  return `tel:${channel.value.replace(/[^+\d]/g, '')}`;
}
