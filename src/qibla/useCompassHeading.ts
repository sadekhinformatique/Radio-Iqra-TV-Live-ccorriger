import { useEffect, useState } from 'react';
import * as Location from 'expo-location';

export type CompassStatus = 'idle' | 'watching' | 'permission-denied' | 'unavailable' | 'error';

export interface CompassState {
  /** Cap vrai en degrés (0–360), ou `null` si le système ne le fournit pas. */
  heading: number | null;
  /** Niveau de calibration du capteur (0–3), ou `null`. */
  accuracyLevel: number | null;
  status: CompassStatus;
  /** Relance la demande (après un refus ou une erreur). */
  retry: () => void;
}

/**
 * Cap vrai fourni par le système (`expo-location`), avec repli explicite en
 * mode degrés si le capteur ou la permission manque. Aucune valeur inventée.
 */
export function useCompassHeading(enabled = true): CompassState {
  const [heading, setHeading] = useState<number | null>(null);
  const [accuracyLevel, setAccuracyLevel] = useState<number | null>(null);
  const [status, setStatus] = useState<CompassStatus>('idle');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let subscription: Location.LocationSubscription | null = null;

    async function start(): Promise<void> {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (cancelled) return;
        if (!permission.granted) {
          setStatus('permission-denied');
          return;
        }
        subscription = await Location.watchHeadingAsync((data) => {
          if (cancelled) return;
          // trueHeading vaut -1 sans cap vrai : on n'affiche pas un cap magnétique comme vrai.
          setHeading(data.trueHeading >= 0 ? data.trueHeading : null);
          setAccuracyLevel(data.accuracy ?? null);
          setStatus('watching');
        });
        if (!cancelled && subscription === null) setStatus('unavailable');
      } catch {
        if (!cancelled) setStatus('error');
      }
    }

    void start();
    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [enabled, attempt]);

  return {
    heading,
    accuracyLevel,
    status,
    retry: () => {
      setStatus('idle');
      setAttempt((value) => value + 1);
    },
  };}

/** Qualifie le niveau de calibration du capteur (0–3) fourni par le système. */
export function classifyCalibration(level: number | null): 'unavailable' | 'poor' | 'fair' | 'good' | 'excellent' {
  if (level === null || !Number.isFinite(level)) return 'unavailable';
  if (level >= 3) return 'excellent';
  if (level >= 2) return 'good';
  if (level >= 1) return 'fair';
  return 'poor';
}
