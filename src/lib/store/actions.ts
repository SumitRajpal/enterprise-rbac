import type {
  AppState,
  Enterprise,
  EnterpriseAdmin,
  Role,
  Session,
  Permission,
  PermissionKey,
  FeatureAssignment,
  EntityFeatureMap,
} from '../types';

// ─── Action Types ─────────────────────────────────────────────

export type AppAction =
  // Auth
  | { type: 'SET_SESSION'; payload: Session }
  | { type: 'CLEAR_SESSION' }

  // App load
  | { type: 'LOAD_SUCCESS'; payload: { enterprises: AppState['enterprises']; ephemeralMode: boolean } }
  | { type: 'LOAD_FAILURE'; payload: string }
  | { type: 'SET_EPHEMERAL_MODE'; payload: boolean }

  // Enterprises
  | { type: 'CREATE_ENTERPRISE'; payload: Enterprise }
  | { type: 'UPDATE_ENTERPRISE'; payload: { id: string; updates: Partial<Enterprise> } }
  | { type: 'DELETE_ENTERPRISE'; payload: { id: string } }
  | { type: 'UPDATE_ENTERPRISE_ENTITIES'; payload: { id: string; entityIds: string[]; features: Record<string, string[]> } }

  // Enterprise Admins
  | { type: 'ADD_ENTERPRISE_ADMIN'; payload: { enterpriseId: string; admin: EnterpriseAdmin } }
  | { type: 'REMOVE_ENTERPRISE_ADMIN'; payload: { enterpriseId: string; adminId: string } }

  // Roles
  | { type: 'CREATE_ROLE'; payload: { enterpriseId: string; role: Role } }
  | { type: 'UPDATE_ROLE'; payload: { enterpriseId: string; role: Role } }
  | { type: 'DELETE_ROLE'; payload: { enterpriseId: string; roleId: string } }

  // Persistence
  | { type: 'MARK_DIRTY' }
  | { type: 'MARK_CLEAN'; payload: { timestamp: number } }
  | { type: 'SET_ERROR'; payload: string | null };

// ─── Action Creators ──────────────────────────────────────────

export const actions = {
  setSession: (session: Session): AppAction => ({ type: 'SET_SESSION', payload: session }),
  clearSession: (): AppAction => ({ type: 'CLEAR_SESSION' }),

  loadSuccess: (enterprises: AppState['enterprises'], ephemeralMode = false): AppAction => ({
    type: 'LOAD_SUCCESS',
    payload: { enterprises, ephemeralMode },
  }),
  loadFailure: (error: string): AppAction => ({ type: 'LOAD_FAILURE', payload: error }),

  createEnterprise: (enterprise: Enterprise): AppAction => ({
    type: 'CREATE_ENTERPRISE',
    payload: enterprise,
  }),
  updateEnterprise: (id: string, updates: Partial<Enterprise>): AppAction => ({
    type: 'UPDATE_ENTERPRISE',
    payload: { id, updates },
  }),
  deleteEnterprise: (id: string): AppAction => ({
    type: 'DELETE_ENTERPRISE',
    payload: { id },
  }),
  updateEnterpriseEntities: (
    id: string,
    entityIds: string[],
    features: Record<string, string[]>
  ): AppAction => ({
    type: 'UPDATE_ENTERPRISE_ENTITIES',
    payload: { id, entityIds, features },
  }),

  addEnterpriseAdmin: (enterpriseId: string, admin: EnterpriseAdmin): AppAction => ({
    type: 'ADD_ENTERPRISE_ADMIN',
    payload: { enterpriseId, admin },
  }),
  removeEnterpriseAdmin: (enterpriseId: string, adminId: string): AppAction => ({
    type: 'REMOVE_ENTERPRISE_ADMIN',
    payload: { enterpriseId, adminId },
  }),

  createRole: (enterpriseId: string, role: Role): AppAction => ({
    type: 'CREATE_ROLE',
    payload: { enterpriseId, role },
  }),
  updateRole: (enterpriseId: string, role: Role): AppAction => ({
    type: 'UPDATE_ROLE',
    payload: { enterpriseId, role },
  }),
  deleteRole: (enterpriseId: string, roleId: string): AppAction => ({
    type: 'DELETE_ROLE',
    payload: { enterpriseId, roleId },
  }),

  markDirty: (): AppAction => ({ type: 'MARK_DIRTY' }),
  markClean: (timestamp: number): AppAction => ({ type: 'MARK_CLEAN', payload: { timestamp } }),
  setError: (error: string | null): AppAction => ({ type: 'SET_ERROR', payload: error }),
};
