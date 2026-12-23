import type { TranslationKey, TranslationVars } from '@/i18n/translate';
import { formatClock } from '@/utils/format';

import type { PlannedAlert } from './alerts';

export type Translate = (key: TranslationKey, vars?: TranslationVars) => string;

/** Titre et corps localisés d'une alerte de prière planifiée. */
export function buildAlertContent(
  alert: PlannedAlert,
  t: Translate,
): { title: string; body: string } {
  const prayer = t(`prayer.${alert.prayer}`);
  return {
    title: t('alerts.prayerTitle', { prayer }),
    body: t('alerts.prayerBody', { prayer, time: formatClock(alert.date) }),
  };
}
