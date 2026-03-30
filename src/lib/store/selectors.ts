import type { AppState, Enterprise, Role, Session } from '../types';

// Stable empty references — prevents new array instances on every selector call
const EMPTY_ROLES: Role[] = [];
const EMPTY_STRINGS: string[] = [];

// ─── Auth selectors ───────────────────────────────────────────

export const selectSession = (state: AppState): Session | null => state.session;
export const selectIsAuthenticated = (state: AppState): boolean => state.session !== null;
export const selectIsSuperAdmin = (state: AppState): boolean =>
  state.session?.userType === 'super_admin';
export const selectIsEnterpriseAdmin = (state: AppState): boolean =>
  state.session?.userType === 'enterprise_admin';
export const selectCurrentEnterpriseId = (state: AppState): string | undefined =>
  state.session?.enterpriseId;

// ─── Enterprise selectors ─────────────────────────────────────

export const selectEnterprises = (state: AppState): Enterprise[] => state.enterprises;

export const selectEnterpriseById =
  (id: string) =>
  (state: AppState): Enterprise | undefined =>
    state.enterprises.find((e) => e.id === id);

export const selectCurrentEnterprise = (state: AppState): Enterprise | undefined => {
  const id = state.session?.enterpriseId;
  if (!id) return undefined;
  return state.enterprises.find((e) => e.id === id);
};

// Memoised slugs — returns same reference when enterprises array hasn't changed
let _lastEnterprisesForSlugs: Enterprise[] | null = null;
let _cachedSlugs: string[] = EMPTY_STRINGS;
export const selectEnterpriseSlugs = (state: AppState): string[] => {
  if (state.enterprises === _lastEnterprisesForSlugs) return _cachedSlugs;
  _lastEnterprisesForSlugs = state.enterprises;
  _cachedSlugs = state.enterprises.map((e) => e.slug);
  return _cachedSlugs;
};

export const selectEnterpriseCount = (state: AppState): number => state.enterprises.length;

export const selectTotalAdminCount = (state: AppState): number =>
  state.enterprises.reduce((acc, e) => acc + e.enterpriseAdmins.length, 0);

export const selectTotalRoleCount = (state: AppState): number =>
  state.enterprises.reduce((acc, e) => acc + e.roles.length, 0);

// ─── Role selectors ───────────────────────────────────────────

export const selectRolesByEnterpriseId =
  (enterpriseId: string) =>
  (state: AppState): Role[] =>
    state.enterprises.find((e) => e.id === enterpriseId)?.roles ?? EMPTY_ROLES;

export const selectRoleById =
  (enterpriseId: string, roleId: string) =>
  (state: AppState): Role | undefined =>
    state.enterprises.find((e) => e.id === enterpriseId)?.roles.find((r) => r.id === roleId);

export const selectCurrentEnterpriseRoles = (state: AppState): Role[] => {
  const id = state.session?.enterpriseId;
  if (!id) return EMPTY_ROLES;
  return state.enterprises.find((e) => e.id === id)?.roles ?? EMPTY_ROLES;
};

// ─── App state selectors ──────────────────────────────────────

export const selectIsDirty = (state: AppState): boolean => state.isDirty;
export const selectIsEphemeralMode = (state: AppState): boolean => state.ephemeralMode;
export const selectError = (state: AppState): string | null => state.error;
export const selectStatus = (state: AppState): AppState['status'] => state.status;
