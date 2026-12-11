import { useSyncExternalStore } from 'react';

/**
 * Tracks whether the API answered the most recent request.
 * Fed by the axios interceptors in api.service.ts; read by <OfflineBanner />.
 */
let reachable = true;
const listeners = new Set<() => void>();

export const reportApiReachable = (value: boolean) => {
  if (value === reachable) return;
  reachable = value;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useApiReachable = () => useSyncExternalStore(subscribe, () => reachable, () => true);
