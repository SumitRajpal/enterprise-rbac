export type StorageError =
  | { code: 'QUOTA_EXCEEDED'; message: string }
  | { code: 'PARSE_FAILURE'; message: string; raw: string }
  | { code: 'UNAVAILABLE'; message: string }
  | { code: 'UNKNOWN'; message: string };

export type StorageResult<T> =
  | { success: true; data: T }
  | { success: false; error: StorageError; data: null };

export type StorageEnvelope<T> = {
  version: number;
  data: T;
  updatedAt: string;
};
