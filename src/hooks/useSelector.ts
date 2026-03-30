'use client';

import { useCallback, useRef } from 'react';
import { useSyncExternalStore } from 'react';
import { useStoreContext } from '@/lib/store/StoreProvider';
import type { AppState } from '@/lib/types';

/**
 * Subscribe to a slice of the app state.
 * Caches result by state reference — prevents new array/object references
 * from triggering infinite render loops with useSyncExternalStore.
 */
export function useSelector<T>(selector: (state: AppState) => T): T {
  const store = useStoreContext();

  // Always keep selector ref up to date without breaking getSnapshot stability
  const selectorRef = useRef(selector);
  selectorRef.current = selector;

  // Cache last (state, result) pair so identical state → identical reference
  const cachedStateRef = useRef<AppState | null>(null);
  const cachedResultRef = useRef<T | null>(null);

  const getSnapshot = useCallback((): T => {
    const state = store.getState();
    if (cachedStateRef.current === state) {
      return cachedResultRef.current as T;
    }
    const result = selectorRef.current(state);
    cachedStateRef.current = state;
    cachedResultRef.current = result;
    return result;
  }, [store]);

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

/**
 * Get the store dispatch function (stable reference).
 */
export function useDispatch() {
  const store = useStoreContext();
  return store.dispatch;
}
