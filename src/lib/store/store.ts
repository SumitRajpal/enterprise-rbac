import type { AppState } from '../types';
import type { AppAction } from './actions';
import { now } from '../utils';

// ─── Initial state ────────────────────────────────────────────

const initialState: AppState = {
  session: null,
  enterprises: [],
  status: 'idle',
  error: null,
  isDirty: false,
  lastFlushed: 0,
  ephemeralMode: false,
};

// ─── Reducer ──────────────────────────────────────────────────

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SESSION':
      return { ...state, session: action.payload };

    case 'CLEAR_SESSION':
      return { ...state, session: null };

    case 'LOAD_SUCCESS':
      return {
        ...state,
        enterprises: action.payload.enterprises,
        ephemeralMode: action.payload.ephemeralMode,
        status: 'idle',
        error: null,
      };

    case 'LOAD_FAILURE':
      return { ...state, status: 'error', error: action.payload };

    case 'SET_EPHEMERAL_MODE':
      return { ...state, ephemeralMode: action.payload };

    case 'CREATE_ENTERPRISE':
      return {
        ...state,
        enterprises: [...state.enterprises, action.payload],
        isDirty: true,
      };

    case 'UPDATE_ENTERPRISE':
      return {
        ...state,
        enterprises: state.enterprises.map((e) =>
          e.id === action.payload.id
            ? { ...e, ...action.payload.updates, updatedAt: now() }
            : e
        ),
        isDirty: true,
      };

    case 'DELETE_ENTERPRISE':
      return {
        ...state,
        enterprises: state.enterprises.filter((e) => e.id !== action.payload.id),
        isDirty: true,
      };

    case 'UPDATE_ENTERPRISE_ENTITIES': {
      const { id, entityIds, features } = action.payload;
      return {
        ...state,
        enterprises: state.enterprises.map((e) => {
          if (e.id !== id) return e;
          // Prune roles that reference removed entities/features
          const roles = e.roles.map((role) => {
            const validPerms = Object.fromEntries(
              Object.entries(role.permissions).filter(([eid]) => entityIds.includes(eid))
            );
            const validFeatures = Object.fromEntries(
              Object.entries(role.features)
                .filter(([eid]) => entityIds.includes(eid))
                .map(([eid, fmap]) => {
                  const allowed = features[eid] ?? [];
                  return [
                    eid,
                    Object.fromEntries(Object.entries(fmap).filter(([fid]) => allowed.includes(fid))),
                  ];
                })
            );
            return { ...role, permissions: validPerms, features: validFeatures };
          });
          return {
            ...e,
            availableEntities: entityIds,
            availableFeatures: features,
            roles,
            updatedAt: now(),
          };
        }),
        isDirty: true,
      };
    }

    case 'ADD_ENTERPRISE_ADMIN':
      return {
        ...state,
        enterprises: state.enterprises.map((e) =>
          e.id === action.payload.enterpriseId
            ? {
                ...e,
                enterpriseAdmins: [...e.enterpriseAdmins, action.payload.admin],
                updatedAt: now(),
              }
            : e
        ),
        isDirty: true,
      };

    case 'REMOVE_ENTERPRISE_ADMIN':
      return {
        ...state,
        enterprises: state.enterprises.map((e) =>
          e.id === action.payload.enterpriseId
            ? {
                ...e,
                enterpriseAdmins: e.enterpriseAdmins.filter(
                  (a) => a.id !== action.payload.adminId
                ),
                updatedAt: now(),
              }
            : e
        ),
        isDirty: true,
      };

    case 'CREATE_ROLE':
      return {
        ...state,
        enterprises: state.enterprises.map((e) =>
          e.id === action.payload.enterpriseId
            ? { ...e, roles: [...e.roles, action.payload.role], updatedAt: now() }
            : e
        ),
        isDirty: true,
      };

    case 'UPDATE_ROLE':
      return {
        ...state,
        enterprises: state.enterprises.map((e) =>
          e.id === action.payload.enterpriseId
            ? {
                ...e,
                roles: e.roles.map((r) =>
                  r.id === action.payload.role.id ? action.payload.role : r
                ),
                updatedAt: now(),
              }
            : e
        ),
        isDirty: true,
      };

    case 'DELETE_ROLE':
      return {
        ...state,
        enterprises: state.enterprises.map((e) =>
          e.id === action.payload.enterpriseId
            ? {
                ...e,
                roles: e.roles.filter((r) => r.id !== action.payload.roleId),
                updatedAt: now(),
              }
            : e
        ),
        isDirty: true,
      };

    case 'MARK_DIRTY':
      return { ...state, isDirty: true };

    case 'MARK_CLEAN':
      return { ...state, isDirty: false, lastFlushed: action.payload.timestamp };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    default:
      return state;
  }
}

// ─── Store factory ────────────────────────────────────────────

type Listener = () => void;

export type Store = {
  getState: () => AppState;
  dispatch: (action: AppAction) => void;
  subscribe: (listener: Listener) => () => void;
  getInitialState: () => AppState;
};

export function createStore(): Store {
  let state = initialState;
  const listeners = new Set<Listener>();

  return {
    getState: () => state,
    getInitialState: () => initialState,
    dispatch: (action: AppAction) => {
      state = reducer(state, action);
      listeners.forEach((l) => l());
    },
    subscribe: (listener: Listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
