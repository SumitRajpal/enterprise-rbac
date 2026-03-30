// ============================================================
// Core Permission Types
// ============================================================

export type PermissionKey = 'read' | 'write' | 'edit' | 'delete';

export type Permission = Record<PermissionKey, boolean>;

export type FeatureAssignment = {
  enabled: boolean;
  value: string | null;
};

// entityId → featureId → FeatureAssignment
export type EntityFeatureMap = Record<string, Record<string, FeatureAssignment>>;

// ============================================================
// Domain Types
// ============================================================

export type Role = {
  id: string;
  name: string;
  permissions: Record<string, Permission>;  // entityId → Permission
  features: EntityFeatureMap;               // entityId → featureId → FeatureAssignment
  stale?: boolean;                          // set by validateRoleIntegrity
  createdAt: string;
  updatedAt: string;
};

export type EnterpriseAdmin = {
  id: string;
  username: string;
  passwordHash: string;
};

export type Enterprise = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  enterpriseAdmins: EnterpriseAdmin[];
  availableEntities: string[];                  // subset of ENTITY_MASTER_LIST ids
  availableFeatures: Record<string, string[]>; // entityId → available featureIds
  roles: Role[];
};

// ============================================================
// Entity / Feature Definitions
// ============================================================

export type EntityDefinition = {
  id: string;
  label: string;
  icon?: string;
  features: string[];
};

export type FeatureDefinition = {
  id: string;
  label: string;
};

// ============================================================
// App State
// ============================================================

export type AppState = {
  session: Session | null;
  enterprises: Enterprise[];
  status: 'idle' | 'loading' | 'error';
  error: string | null;
  isDirty: boolean;
  lastFlushed: number;
  ephemeralMode: boolean; // localStorage unavailable
};

export type Session = {
  userId: string;
  userType: 'super_admin' | 'enterprise_admin';
  enterpriseId?: string;
  username: string;
};

// ============================================================
// Wizard / Form Types
// ============================================================

export type RoleBuilderState = {
  currentStep: 0 | 1 | 2;
  completedSteps: Set<number>;
  roleName: string;
  selectedEntityIds: string[];
  permissions: Record<string, Permission>;
  featureAssignments: EntityFeatureMap;
  mode: 'create' | 'edit';
  originalRole: Role | null;
  isDirty: boolean;
  isSubmitting: boolean;
  stepError: string | null;
};

// ============================================================
// Component Prop Discriminated Unions
// ============================================================

export type EntityTreeProps =
  | {
      variant: 'availability';
      allEntities: EntityDefinition[];
      selectedEntityIds: string[];
      selectedFeatures: Record<string, string[]>;
      onChange: (entityIds: string[], features: Record<string, string[]>) => void;
      disabled?: boolean;
    }
  | {
      variant: 'entity-select';
      availableEntities: EntityDefinition[];
      selectedEntityIds: string[];
      onChange: (ids: string[]) => void;
      disabled?: boolean;
    }
  | {
      variant: 'feature-assign';
      availableEntities: EntityDefinition[];
      availableFeatures: Record<string, string[]>;
      selectedEntityIds: string[];
      assignments: EntityFeatureMap;
      onChange: (assignments: EntityFeatureMap) => void;
      disabled?: boolean;
    };

// ============================================================
// Storage Types
// ============================================================

export type StorageErrorCode = 'QUOTA_EXCEEDED' | 'PARSE_FAILURE' | 'UNAVAILABLE' | 'UNKNOWN';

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

// ============================================================
// Integrity
// ============================================================

export type RoleIntegrityResult = {
  isValid: boolean;
  removedEntityIds: string[];
  removedFeatureIds: Array<{ entityId: string; featureId: string }>;
};
