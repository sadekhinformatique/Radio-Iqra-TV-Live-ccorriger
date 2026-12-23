import { useSyncExternalStore } from 'react';

/** Faux `expo-network` : état réactif contrôlable depuis les tests. */

export interface FakeNetworkState {
  type: string;
  isConnected: boolean;
  isInternetReachable: boolean;
}

const ONLINE: FakeNetworkState = {
  type: 'WIFI',
  isConnected: true,
  isInternetReachable: true,
};

let networkState: FakeNetworkState = ONLINE;
const listeners = new Set<() => void>();

export function setFakeNetworkState(next: Partial<FakeNetworkState>): void {
  networkState = { ...networkState, ...next };
  for (const listener of listeners) listener();
}

export function resetFakeNetwork(): void {
  networkState = ONLINE;
  for (const listener of listeners) listener();
}

export function useNetworkState(): FakeNetworkState {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => networkState,
  );
}

export async function getNetworkStateAsync(): Promise<FakeNetworkState> {
  return networkState;
}

export function addNetworkStateListener(): { remove: () => void } {
  return { remove: () => {} };
}

export const NetworkStateType = {
  NONE: 'NONE',
  WIFI: 'WIFI',
  CELLULAR: 'CELLULAR',
  UNKNOWN: 'UNKNOWN',
} as const;
