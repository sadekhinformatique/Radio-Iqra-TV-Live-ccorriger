import { Redirect } from 'expo-router';

import { useSettings } from '@/settings/SettingsProvider';

/**
 * 01 — Bootstrap : aiguille vers Bienvenue (premier lancement) ou vers l'onglet Direct.
 * Les polices et les réglages sont déjà chargés par le layout racine (splash natif masqué).
 */
export default function BootstrapScreen() {
  const { settings } = useSettings();
  return <Redirect href={settings.onboardingSeen ? '/direct' : '/bienvenue'} />;
}
