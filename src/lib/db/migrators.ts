import type { AppState } from '../types';

type Migrator = (data: unknown) => unknown;

// Add migrators as schema evolves
// e.g. migrators[1] = (data) => ({ ...data, newField: defaultValue })
const migrators: Record<number, Migrator> = {};

export function migrateData(raw: unknown, fromVersion: number, toVersion: number): unknown {
  let data = raw;
  for (let v = fromVersion; v < toVersion; v++) {
    const migrator = migrators[v];
    if (migrator) {
      data = migrator(data);
    }
  }
  return data;
}

export function isValidAppState(data: unknown): data is AppState {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return (
    'enterprises' in d &&
    Array.isArray(d.enterprises)
  );
}
