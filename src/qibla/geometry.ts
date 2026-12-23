/**
 * Géométrie de la Qibla : cap initial (grand cercle) vers la Kaaba.
 * Aucune dépendance native : testable partout.
 */

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;
const toDegrees = (radians: number): number => (radians * 180) / Math.PI;

/** Normalise un angle dans [0, 360). */
export function normalizeDegrees(degrees: number): number {
  const wrapped = degrees % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

/**
 * Cap initial depuis `from` vers `to` (0° = nord, 90° = est).
 * Formule du cap orthodromique.
 */
export function bearingTo(from: GeoPoint, to: GeoPoint): number {
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const deltaLng = toRadians(to.longitude - from.longitude);
  const y = Math.sin(deltaLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLng);
  return normalizeDegrees(toDegrees(Math.atan2(y, x)));
}

/** Écart angulaire signé le plus court entre deux caps, dans ]-180, 180]. */
export function angleDelta(from: number, to: number): number {
  return ((normalizeDegrees(to) - normalizeDegrees(from) + 540) % 360) - 180;
}

/** Vrai si l'appareil est aligné sur la Qibla à `tolerance` degrés près. */
export function isAligned(heading: number, bearing: number, tolerance = 5): boolean {
  return Math.abs(angleDelta(heading, bearing)) <= tolerance;
}

export type HeadingAccuracy = 'poor' | 'fair' | 'good' | 'excellent' | 'unavailable';

/**
 * Qualifie la précision du cap à partir de la marge d'erreur en degrés
 * (valeur fournie par le système, jamais inventée).
 */
export function classifyAccuracy(degrees: number | null | undefined): HeadingAccuracy {
  if (degrees === null || degrees === undefined || !Number.isFinite(degrees)) return 'unavailable';
  if (degrees <= 10) return 'excellent';
  if (degrees <= 20) return 'good';
  if (degrees <= 35) return 'fair';
  return 'poor';
}

/** Rotation à appliquer à la rose des vents : cap de l'appareil − cap de la Qibla. */
export function compassRotation(heading: number, bearing: number): number {
  return angleDelta(bearing, heading);
}
