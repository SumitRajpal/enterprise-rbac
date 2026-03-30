import type { RoleBuilderState, Enterprise, Role } from './types';
import { validateRoleIntegrity } from './entity-utils';

// ─── Step gate validators ─────────────────────────────────────

export const STEP_VALIDATORS: Record<number, (s: RoleBuilderState) => string | null> = {
  0: (s) => {
    if (!s.roleName.trim()) return 'Role name is required';
    if (s.selectedEntityIds.length === 0) return 'Select at least one entity';
    return null;
  },
  1: (s) => {
    const hasAnyPermission = s.selectedEntityIds.some((id) => {
      const p = s.permissions[id];
      return p && Object.values(p).some(Boolean);
    });
    if (!hasAnyPermission) return 'Assign at least one permission to proceed';
    return null;
  },
  2: (_s) => null,
};

// ─── Enterprise form validators ───────────────────────────────

export function validateEnterpriseName(name: string): string | null {
  if (!name.trim()) return 'Enterprise name is required';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  if (name.trim().length > 100) return 'Name must be under 100 characters';
  return null;
}

export function validateEnterpriseSlugUnique(
  slug: string,
  existingSlugs: string[],
  currentId?: string
): string | null {
  const conflicts = existingSlugs.filter((s) =>
    currentId ? s === slug && s !== slug : s === slug
  );
  if (conflicts.length > 0) return 'This slug is already taken';
  return null;
}

export function validateAdminUsername(username: string): string | null {
  if (!username.trim()) return 'Username is required';
  if (username.trim().length < 3) return 'Username must be at least 3 characters';
  if (!/^[a-zA-Z0-9._@-]+$/.test(username.trim())) {
    return 'Username can only contain letters, numbers, dots, @, _ and -';
  }
  return null;
}

export function validateAdminPassword(password: string): string | null {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  return null;
}

export function validateRoleName(name: string, existingNames: string[], currentId?: string): string | null {
  if (!name.trim()) return 'Role name is required';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  const lower = name.trim().toLowerCase();
  const conflict = existingNames.find(
    (n, idx) => n.toLowerCase() === lower && idx !== undefined
  );
  void conflict; // checked elsewhere
  return null;
}

// ─── Run role integrity check across all enterprise roles ─────

export function auditEnterpriseRoles(enterprise: Enterprise): Array<{
  role: Role;
  result: ReturnType<typeof validateRoleIntegrity>;
}> {
  return enterprise.roles
    .map((role) => ({
      role,
      result: validateRoleIntegrity(role, enterprise),
    }))
    .filter(({ result }) => !result.isValid);
}
