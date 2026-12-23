import { isAllowedMediaUrl, stationOrigin } from '../../config/stations';

import { resolveApiUrl, type OnDemandItem } from './contracts';

/**
 * Résout l'URL de téléchargement relative d'une émission contre l'origine de la
 * station et vérifie qu'elle reste sur l'hôte HTTPS autorisé.
 */
export function resolveOnDemandUrl(item: Pick<OnDemandItem, 'download_url'>): string | null {
  const absolute = resolveApiUrl(item.download_url, stationOrigin());
  if (absolute === null || !isAllowedMediaUrl(absolute)) return null;
  return absolute;
}
