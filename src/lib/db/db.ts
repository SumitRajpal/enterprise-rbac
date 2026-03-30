'use client';

import { STORAGE_KEY, STORAGE_VERSION, DEFAULT_SUPER_ADMIN } from '../constants';
import { hashPassword, now } from '../utils';
import type { AppState } from '../types';
import type { StorageResult, StorageEnvelope } from './storage-types';
import { migrateData, isValidAppState } from './migrators';

// ─── Availability check ───────────────────────────────────────

export function isStorageAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const key = '__storage_test__';
    localStorage.setItem(key, key);
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

// ─── Default seed data ────────────────────────────────────────

function createDefaultState(): AppState {
  return {
    session: null,
    enterprises: [],
    status: 'idle',
    error: null,
    isDirty: false,
    lastFlushed: 0,
    ephemeralMode: false,
  };
}

function createSeedData(): StoredData {
  return {
    superAdmin: {
      id: DEFAULT_SUPER_ADMIN.id,
      username: DEFAULT_SUPER_ADMIN.username,
      passwordHash: hashPassword(DEFAULT_SUPER_ADMIN.password),
    },
    enterprises: [],
  };
}

// ─── Stored data shape (what goes to localStorage) ────────────

export type StoredData = {
  superAdmin: {
    id: string;
    username: string;
    passwordHash: string;
  };
  enterprises: AppState['enterprises'];
};

// ─── Read ─────────────────────────────────────────────────────

export function readStorage(): StorageResult<StoredData> {
  if (!isStorageAvailable()) {
    return {
      success: false,
      error: { code: 'UNAVAILABLE', message: 'localStorage is not available (private browsing?)' },
      data: null,
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // First run — seed defaults
      const seed = createSeedData();
      writeStorage(seed);
      return { success: true, data: seed };
    }

    const envelope = JSON.parse(raw) as StorageEnvelope<StoredData>;
    let data = envelope.data;

    if (envelope.version < STORAGE_VERSION) {
      data = migrateData(data, envelope.version, STORAGE_VERSION) as StoredData;
    }

    if (!data || !data.enterprises) {
      throw new Error('Invalid data shape');
    }

    return { success: true, data };
  } catch (e) {
    const raw = localStorage.getItem(STORAGE_KEY) ?? '';
    return {
      success: false,
      error: {
        code: 'PARSE_FAILURE',
        message: e instanceof Error ? e.message : 'Unknown parse error',
        raw,
      },
      data: null,
    };
  }
}

// ─── Write ────────────────────────────────────────────────────

export function writeStorage(data: StoredData): StorageResult<void> {
  if (!isStorageAvailable()) {
    return {
      success: false,
      error: { code: 'UNAVAILABLE', message: 'localStorage is not available' },
      data: null,
    };
  }

  try {
    const envelope: StorageEnvelope<StoredData> = {
      version: STORAGE_VERSION,
      data,
      updatedAt: now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
    return { success: true, data: undefined };
  } catch (e) {
    const isQuota =
      e instanceof DOMException &&
      (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    return {
      success: false,
      error: isQuota
        ? { code: 'QUOTA_EXCEEDED', message: 'Storage quota exceeded' }
        : { code: 'UNKNOWN', message: e instanceof Error ? e.message : 'Unknown error' },
      data: null,
    };
  }
}

// ─── Reset ────────────────────────────────────────────────────

export function resetStorage(): StorageResult<StoredData> {
  if (!isStorageAvailable()) {
    return {
      success: false,
      error: { code: 'UNAVAILABLE', message: 'localStorage is not available' },
      data: null,
    };
  }
  localStorage.removeItem(STORAGE_KEY);
  const seed = createSeedData();
  writeStorage(seed);
  return { success: true, data: seed };
}

// ─── Export raw backup ────────────────────────────────────────

export function exportRawBackup(): string {
  if (!isStorageAvailable()) return '';
  return localStorage.getItem(STORAGE_KEY) ?? '';
}

// ─── Build in-memory AppState from stored data ────────────────

export function buildAppState(stored: StoredData): AppState {
  return {
    ...createDefaultState(),
    enterprises: stored.enterprises,
  };
}

// ─── Convert AppState back to StoredData (with superAdmin) ────

export function toStoredData(state: AppState, superAdmin: StoredData['superAdmin']): StoredData {
  return {
    superAdmin,
    enterprises: state.enterprises,
  };
}

export { isValidAppState, createDefaultState };
