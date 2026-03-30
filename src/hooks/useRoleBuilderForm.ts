'use client';

import { useReducer, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Enterprise, Role, Permission, PermissionKey, EntityFeatureMap, RoleBuilderState } from '@/lib/types';
import { applyPermissionCascade, defaultPermission } from '@/lib/permission-cascade';
import { STEP_VALIDATORS } from '@/lib/validators';
import { generateId, now } from '@/lib/utils';
import { useDispatch } from './useSelector';
import { actions } from '@/lib/store/actions';
import { toast } from 'sonner';

// ─── Reducer actions ──────────────────────────────────────────

type WizardAction =
  | { type: 'SET_ROLE_NAME'; payload: string }
  | { type: 'SET_SELECTED_ENTITIES'; payload: string[] }
  | { type: 'SET_PERMISSION'; payload: { entityId: string; key: PermissionKey; value: boolean } }
  | { type: 'SET_FEATURE_ASSIGNMENT'; payload: { assignments: EntityFeatureMap } }
  | { type: 'NAVIGATE_TO_STEP'; payload: 0 | 1 | 2 }
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_FAILURE' }
  | { type: 'SET_STEP_ERROR'; payload: string | null }
  | { type: 'RESET'; payload?: Role };

function buildInitialState(initialRole?: Role): RoleBuilderState {
  if (!initialRole) {
    return {
      currentStep: 0,
      completedSteps: new Set(),
      roleName: '',
      selectedEntityIds: [],
      permissions: {},
      featureAssignments: {},
      mode: 'create',
      originalRole: null,
      isDirty: false,
      isSubmitting: false,
      stepError: null,
    };
  }

  // Edit mode — pre-fill from existing role
  return {
    currentStep: 0,
    completedSteps: new Set([0, 1, 2]),
    roleName: initialRole.name,
    selectedEntityIds: Object.keys(initialRole.permissions),
    permissions: { ...initialRole.permissions },
    featureAssignments: { ...initialRole.features },
    mode: 'edit',
    originalRole: initialRole,
    isDirty: false,
    isSubmitting: false,
    stepError: null,
  };
}

function wizardReducer(state: RoleBuilderState, action: WizardAction): RoleBuilderState {
  switch (action.type) {
    case 'SET_ROLE_NAME':
      return { ...state, roleName: action.payload, isDirty: true, stepError: null };

    case 'SET_SELECTED_ENTITIES': {
      const newIds = action.payload;
      // Prune permissions and features for removed entities
      const permissions = Object.fromEntries(
        Object.entries(state.permissions).filter(([id]) => newIds.includes(id))
      );
      const featureAssignments = Object.fromEntries(
        Object.entries(state.featureAssignments).filter(([id]) => newIds.includes(id))
      );
      return {
        ...state,
        selectedEntityIds: newIds,
        permissions,
        featureAssignments,
        isDirty: true,
        stepError: null,
      };
    }

    case 'SET_PERMISSION': {
      const { entityId, key, value } = action.payload;
      const updated = applyPermissionCascade(state.permissions, entityId, key, value);
      return { ...state, permissions: updated, isDirty: true };
    }

    case 'SET_FEATURE_ASSIGNMENT':
      return { ...state, featureAssignments: action.payload.assignments, isDirty: true };

    case 'NAVIGATE_TO_STEP':
      return { ...state, currentStep: action.payload, stepError: null };

    case 'NEXT_STEP': {
      const error = STEP_VALIDATORS[state.currentStep]?.(state);
      if (error) return { ...state, stepError: error };
      const nextStep = Math.min(state.currentStep + 1, 2) as 0 | 1 | 2;
      const completedSteps = new Set(state.completedSteps);
      completedSteps.add(state.currentStep);
      return { ...state, currentStep: nextStep, completedSteps, stepError: null };
    }

    case 'PREV_STEP': {
      const prevStep = Math.max(state.currentStep - 1, 0) as 0 | 1 | 2;
      return { ...state, currentStep: prevStep, stepError: null };
    }

    case 'SUBMIT_START':
      return { ...state, isSubmitting: true };

    case 'SUBMIT_SUCCESS':
      return { ...state, isSubmitting: false, isDirty: false };

    case 'SUBMIT_FAILURE':
      return { ...state, isSubmitting: false };

    case 'SET_STEP_ERROR':
      return { ...state, stepError: action.payload };

    case 'RESET':
      return buildInitialState(action.payload);

    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────

export function useRoleBuilderForm(enterprise: Enterprise, initialRole?: Role) {
  const [state, dispatch] = useReducer(wizardReducer, undefined, () =>
    buildInitialState(initialRole)
  );
  const storeDispatch = useDispatch();
  const router = useRouter();

  const setRoleName = useCallback((name: string) => {
    dispatch({ type: 'SET_ROLE_NAME', payload: name });
  }, []);

  const setSelectedEntities = useCallback((ids: string[]) => {
    dispatch({ type: 'SET_SELECTED_ENTITIES', payload: ids });
  }, []);

  const setPermission = useCallback((entityId: string, key: PermissionKey, value: boolean) => {
    dispatch({ type: 'SET_PERMISSION', payload: { entityId, key, value } });
  }, []);

  const setFeatureAssignments = useCallback((assignments: EntityFeatureMap) => {
    dispatch({ type: 'SET_FEATURE_ASSIGNMENT', payload: { assignments } });
  }, []);

  const nextStep = useCallback(() => dispatch({ type: 'NEXT_STEP' }), []);
  const prevStep = useCallback(() => dispatch({ type: 'PREV_STEP' }), []);
  const goToStep = useCallback(
    (step: 0 | 1 | 2) => dispatch({ type: 'NAVIGATE_TO_STEP', payload: step }),
    []
  );

  const getPermissionMatrixRows = useCallback(() => {
    return state.selectedEntityIds.map((entityId) => {
      const entity = enterprise.availableEntities.find((id) => id === entityId);
      return {
        entityId,
        entityLabel: entityId.charAt(0).toUpperCase() + entityId.slice(1),
        permission: state.permissions[entityId] ?? defaultPermission(),
      };
    });
  }, [state.selectedEntityIds, state.permissions, enterprise.availableEntities]);

  const handleSubmit = useCallback(async () => {
    // Validate final step
    const err = STEP_VALIDATORS[2]?.(state);
    if (err) {
      dispatch({ type: 'SET_STEP_ERROR', payload: err });
      return;
    }

    // Check role name unique
    const nameConflict = enterprise.roles.some(
      (r) =>
        r.name.toLowerCase() === state.roleName.trim().toLowerCase() &&
        r.id !== state.originalRole?.id
    );
    if (nameConflict) {
      dispatch({ type: 'SET_STEP_ERROR', payload: 'A role with this name already exists' });
      return;
    }

    dispatch({ type: 'SUBMIT_START' });

    const roleData: Role = {
      id: state.originalRole?.id ?? generateId(),
      name: state.roleName.trim(),
      permissions: state.permissions,
      features: state.featureAssignments,
      createdAt: state.originalRole?.createdAt ?? now(),
      updatedAt: now(),
    };

    if (state.mode === 'create') {
      storeDispatch(actions.createRole(enterprise.id, roleData));
      toast.success(`Role "${roleData.name}" created`);
    } else {
      storeDispatch(actions.updateRole(enterprise.id, roleData));
      toast.success(`Role "${roleData.name}" updated`);
    }

    dispatch({ type: 'SUBMIT_SUCCESS' });
    router.push('/enterprise/roles');
  }, [state, enterprise, storeDispatch, router]);

  return {
    state,
    setRoleName,
    setSelectedEntities,
    setPermission,
    setFeatureAssignments,
    nextStep,
    prevStep,
    goToStep,
    getPermissionMatrixRows,
    handleSubmit,
  };
}
