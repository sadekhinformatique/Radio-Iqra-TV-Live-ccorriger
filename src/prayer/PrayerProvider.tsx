import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import {
  createDefaultPrayerPreferences,
  loadPrayerPreferences,
  savePrayerPreferences,
  type PrayerCity,
  type PrayerPreferences,
} from '@/storage/prayer';
import type { PrayerMadhabName, PrayerMethodName } from '../../config/stations/types';

import { buildAlertContent } from './alertContent';
import { canScheduleAlerts, ensurePrayerChannel, reschedulePrayerAlerts } from './alertScheduler';
import {
  computePrayerTimes,
  toDateKey,
  type PrayerAlertName,
  type PrayerDateMap,
} from './prayerTimes';

export interface PrayerContextValue {
  preferences: PrayerPreferences;
  hydrated: boolean;
  storageError: boolean;
  /** Horaires du jour pour la ville choisie, ou `null` (pas de ville / calcul impossible). */
  todayTimes: PrayerDateMap | null;
  calculationError: boolean;
  setCity: (city: PrayerCity | null) => Promise<boolean>;
  setMethod: (method: PrayerMethodName) => Promise<boolean>;
  setMadhab: (madhab: PrayerMadhabName) => Promise<boolean>;
  setAlertsEnabled: (enabled: boolean) => Promise<boolean>;
  toggleAlertPrayer: (prayer: PrayerAlertName) => Promise<boolean>;
}

const PrayerContext = createContext<PrayerContextValue | null>(null);

/** Préférences de prière (ville, méthode, madhab, alertes) + horaires du jour calculés localement. */
export function PrayerProvider({ children }: PropsWithChildren) {
  const { t } = useI18n();
  const [preferences, setPreferences] = useState<PrayerPreferences>(createDefaultPrayerPreferences);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const preferencesRef = useRef<PrayerPreferences>(preferences);
  const reschedulingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void loadPrayerPreferences()
      .then((loaded) => {
        if (cancelled) return;
        preferencesRef.current = loaded;
        setPreferences(loaded);
      })
      .catch(() => {
        if (!cancelled) setStorageError(true);
      })
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback(async (patch: Partial<PrayerPreferences>): Promise<boolean> => {
    const next = { ...preferencesRef.current, ...patch };
    try {
      await savePrayerPreferences(next);
    } catch {
      setStorageError(true);
      return false;
    }
    preferencesRef.current = next;
    setPreferences(next);
    setStorageError(false);
    return true;
  }, []);

  const setCity = useCallback((city: PrayerCity | null) => update({ city }), [update]);
  const setMethod = useCallback(
    (method: PrayerMethodName) => update({ method }),
    [update],
  );
  const setMadhab = useCallback(
    (madhab: PrayerMadhabName) => update({ madhab }),
    [update],
  );
  const setAlertsEnabled = useCallback(
    (alertsEnabled: boolean) => update({ alertsEnabled }),
    [update],
  );
  const toggleAlertPrayer = useCallback(
    (prayer: PrayerAlertName) => {
      const current = preferencesRef.current.alertPrayers;
      const alertPrayers = current.includes(prayer)
        ? current.filter((item) => item !== prayer)
        : [...current, prayer];
      return update({ alertPrayers });
    },
    [update],
  );

  const dateKey = toDateKey(new Date());
  const todayTimes = useMemo<PrayerDateMap | null>(() => {
    if (!preferences.city) return null;
    try {
      return computePrayerTimes(preferences.city, new Date(`${dateKey}T12:00:00`), {
        method: preferences.method,
        madhab: preferences.madhab,
      });
    } catch {
      return null;
    }
  }, [preferences.city, preferences.method, preferences.madhab, dateKey]);

  const calculationError = preferences.city !== null && todayTimes === null;

  // Replanification automatique de la fenêtre glissante de 7 jours à l'ouverture
  // et à chaque retour au premier plan (les alertes anciennes seraient perdues sinon).
  useEffect(() => {
    if (!hydrated) return;
    const city = preferences.city;
    if (!preferences.alertsEnabled || city === null) return;
    let cancelled = false;

    const run = async (): Promise<void> => {
      if (reschedulingRef.current || cancelled) return;
      reschedulingRef.current = true;
      try {
        if (!(await canScheduleAlerts())) return;
        await ensurePrayerChannel(t('alerts.channelName'), t('alerts.channelDescription'));
        await reschedulePrayerAlerts({
          city,
          settings: { method: preferences.method, madhab: preferences.madhab },
          prayers: preferences.alertPrayers,
          now: new Date(),
          buildContent: (alert) => buildAlertContent(alert, t),
        });
      } catch {
        // Échec silencieux : nouvelle tentative à la prochaine ouverture ou au retour au premier plan.
      } finally {
        reschedulingRef.current = false;
      }
    };

    void run();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void run();
    });
    return () => {
      cancelled = true;
      subscription.remove();
    };
  }, [
    hydrated,
    preferences.alertsEnabled,
    preferences.city,
    preferences.method,
    preferences.madhab,
    preferences.alertPrayers,
    t,
  ]);

  const value = useMemo<PrayerContextValue>(
    () => ({
      preferences,
      hydrated,
      storageError,
      todayTimes,
      calculationError,
      setCity,
      setMethod,
      setMadhab,
      setAlertsEnabled,
      toggleAlertPrayer,
    }),
    [
      preferences,
      hydrated,
      storageError,
      todayTimes,
      calculationError,
      setCity,
      setMethod,
      setMadhab,
      setAlertsEnabled,
      toggleAlertPrayer,
    ],
  );

  return <PrayerContext.Provider value={value}>{children}</PrayerContext.Provider>;
}

export function usePrayer(): PrayerContextValue {
  const value = useContext(PrayerContext);
  if (value === null) throw new Error('usePrayer doit être utilisé dans <PrayerProvider>.');
  return value;
}
