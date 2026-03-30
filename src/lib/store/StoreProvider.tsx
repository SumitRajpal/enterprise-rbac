'use client';

import React, { createContext, useContext, useRef, useEffect } from 'react';
import { createStore, type Store } from './store';
import { actions } from './actions';
import { readStorage, writeStorage, buildAppState, toStoredData } from '../db/db';
import { isStorageAvailable } from '../db/db';

const StoreContext = createContext<Store | null>(null);

let _store: Store | null = null;

export function getStore(): Store {
  if (!_store) {
    _store = createStore();
  }
  return _store;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<Store>(getStore());
  const store = storeRef.current;

  // Track superAdmin from initial load to include in writes
  const superAdminRef = useRef<{ id: string; username: string; passwordHash: string } | null>(null);

  // Load initial data on mount
  useEffect(() => {
    const result = readStorage();

    if (!result.success) {
      if (result.error.code === 'UNAVAILABLE') {
        store.dispatch(actions.loadSuccess([], true)); // ephemeral mode
      } else {
        store.dispatch(actions.loadFailure(result.error.message));
      }
      return;
    }

    superAdminRef.current = result.data.superAdmin;
    const appState = buildAppState(result.data);
    store.dispatch(actions.loadSuccess(appState.enterprises, false));
  }, [store]);

  // Debounced persist to localStorage
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const unsubscribe = store.subscribe(() => {
      const state = store.getState();
      if (!state.isDirty || state.ephemeralMode) return;
      if (!superAdminRef.current) return;

      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        const stored = toStoredData(state, superAdminRef.current!);
        const result = writeStorage(stored);
        if (result.success) {
          store.dispatch(actions.markClean(Date.now()));
        } else {
          store.dispatch(actions.setError(`Failed to save: ${result.error.message}`));
        }
        timeoutId = null;
      }, 500);
    });

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      unsubscribe();
    };
  }, [store]);

  return (
    <StoreContext.Provider value={store}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStoreContext(): Store {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error('useStoreContext must be used within StoreProvider');
  }
  return store;
}

// Expose the superAdmin ref for auth operations
export function getSuperAdminRef() {
  // This is accessed via the store's current state loaded from storage
  const state = getStore().getState();
  return state;
}
