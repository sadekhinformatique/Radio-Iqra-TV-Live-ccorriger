import { jest } from '@jest/globals';

/** Faux `expo-location` : permissions accordées, capteur sans données par défaut. */

export const requestForegroundPermissionsAsync = jest.fn(async () => ({
  granted: true,
  status: 'granted',
  canAskAgain: true,
  expires: 'never',
}));

export const watchHeadingAsync = jest.fn(async () => ({ remove: () => {} }));

export const getCurrentPositionAsync = jest.fn(async () => ({
  coords: {
    latitude: 12.3657,
    longitude: -1.5339,
    altitude: null,
    accuracy: 10,
    altitudeAccuracy: null,
    heading: null,
    speed: null,
  },
  timestamp: 0,
}));

export type LocationSubscription = { remove: () => void };
