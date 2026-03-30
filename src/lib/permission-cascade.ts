import type { Permission, PermissionKey } from './types';

/**
 * Applies cascade rules when a permission toggle changes.
 * Pure function — no side effects.
 *
 * Rules:
 *  - Enabling write/edit/delete → auto-enables read
 *  - Disabling read → auto-disables write, edit, delete
 */
export function applyPermissionCascade(
  current: Record<string, Permission>,
  entityId: string,
  key: PermissionKey,
  value: boolean
): Record<string, Permission> {
  const existing = current[entityId] ?? defaultPermission();
  let updated = { ...existing, [key]: value };

  if (value) {
    // Enabling write/edit/delete implies read
    if (key === 'write' || key === 'edit' || key === 'delete') {
      updated = { ...updated, read: true };
    }
  } else {
    // Disabling read cascades off all others
    if (key === 'read') {
      updated = { ...updated, write: false, edit: false, delete: false };
    }
  }

  return { ...current, [entityId]: updated };
}

export function defaultPermission(): Permission {
  return { read: false, write: false, edit: false, delete: false };
}

/**
 * Returns which permission keys are disabled based on current state.
 * read=false → write, edit, delete are all disabled
 */
export function getDisabledPermissions(permission: Permission): Set<PermissionKey> {
  const disabled = new Set<PermissionKey>();
  if (!permission.read) {
    disabled.add('write');
    disabled.add('edit');
    disabled.add('delete');
  }
  return disabled;
}

/**
 * Summarizes a role's permissions as a human-readable string.
 * e.g. "R W E" for read+write+edit
 */
export function permissionSummary(permission: Permission): string {
  const letters: string[] = [];
  if (permission.read)   letters.push('R');
  if (permission.write)  letters.push('W');
  if (permission.edit)   letters.push('E');
  if (permission.delete) letters.push('D');
  return letters.join(' ') || '—';
}

/**
 * Count total permissions enabled across all entities in a role.
 */
export function countTotalPermissions(permissions: Record<string, Permission>): number {
  return Object.values(permissions).reduce((total, p) => {
    return total + (p.read ? 1 : 0) + (p.write ? 1 : 0) + (p.edit ? 1 : 0) + (p.delete ? 1 : 0);
  }, 0);
}
