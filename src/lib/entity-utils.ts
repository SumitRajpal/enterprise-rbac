import { ENTITY_MAP, ENTITY_MASTER_LIST } from './constants';
import type { EntityDefinition, EntityFeatureMap, Role, Enterprise, RoleIntegrityResult } from './types';

// ─── Tree node types for the TreeSelect primitive ─────────────

export type TreeNode = {
  id: string;
  label: string;
  parentId?: string;
  children?: TreeNode[];
};

/**
 * Build tree nodes from the entity master list, filtering to
 * only the entities/features that are available.
 */
export function buildEntityFeatureNodes(
  availableEntities: EntityDefinition[],
  availableFeatures: Record<string, string[]>
): TreeNode[] {
  return availableEntities.map((entity) => {
    const featureIds = availableFeatures[entity.id] ?? entity.features;
    const children: TreeNode[] = featureIds.map((fId) => ({
      id: `${entity.id}::${fId}`,
      label: formatFeatureLabel(fId),
      parentId: entity.id,
    }));

    return {
      id: entity.id,
      label: entity.label,
      children,
    };
  });
}

/**
 * Build entity-only tree nodes (no feature children).
 */
export function buildEntityNodes(availableEntities: EntityDefinition[]): TreeNode[] {
  return availableEntities.map((entity) => ({
    id: entity.id,
    label: entity.label,
  }));
}

/**
 * Compute the Set of checked node IDs from the flat feature selection state.
 * Format: entity IDs for entities, "entityId::featureId" for features.
 */
export function computeCheckedSet(
  selectedEntityIds: string[],
  selectedFeatures: Record<string, string[]>,
  availableFeatures: Record<string, string[]>
): Set<string> {
  const checked = new Set<string>();

  for (const entityId of selectedEntityIds) {
    const available = availableFeatures[entityId] ?? ENTITY_MAP[entityId]?.features ?? [];
    const selected = selectedFeatures[entityId] ?? [];

    for (const fId of selected) {
      checked.add(`${entityId}::${fId}`);
    }

    // Entity is "checked" only if ALL available features are selected
    if (available.length > 0 && available.every((f) => selected.includes(f))) {
      checked.add(entityId);
    }
  }

  return checked;
}

/**
 * Compute indeterminate nodes: entities where some (but not all) features are selected.
 */
export function computeIndeterminate(
  nodes: TreeNode[],
  checked: Set<string>
): Set<string> {
  const indeterminate = new Set<string>();

  for (const node of nodes) {
    if (!node.children || node.children.length === 0) continue;

    const allChecked = node.children.every((c) => checked.has(c.id));
    const someChecked = node.children.some((c) => checked.has(c.id));

    if (someChecked && !allChecked) {
      indeterminate.add(node.id);
    }
  }

  return indeterminate;
}

/**
 * Given a checked set of entity/feature node IDs, derive the
 * canonical selectedEntityIds and selectedFeatures state.
 */
export function deriveSelectionFromChecked(
  checked: Set<string>,
  nodes: TreeNode[]
): { selectedEntityIds: string[]; selectedFeatures: Record<string, string[]> } {
  const selectedEntityIds: string[] = [];
  const selectedFeatures: Record<string, string[]> = {};

  for (const node of nodes) {
    const entityId = node.id;
    const children = node.children ?? [];

    const selectedChildFeatures = children
      .filter((c) => checked.has(c.id))
      .map((c) => c.id.split('::')[1]);

    if (selectedChildFeatures.length > 0 || checked.has(entityId)) {
      selectedEntityIds.push(entityId);
      selectedFeatures[entityId] =
        checked.has(entityId) && children.length > 0
          ? children.map((c) => c.id.split('::')[1])
          : selectedChildFeatures;
    }
  }

  return { selectedEntityIds, selectedFeatures };
}

/**
 * When entity-level checkbox is clicked, determine new state.
 * If any child is checked OR entity itself was checked → uncheck all.
 * If nothing checked → check all children.
 */
export function toggleEntityInChecked(
  entityNode: TreeNode,
  checked: Set<string>,
  indeterminate: Set<string>
): Set<string> {
  const next = new Set(checked);
  const entityId = entityNode.id;
  const children = entityNode.children ?? [];

  const isChecked = checked.has(entityId);
  const isIndet = indeterminate.has(entityId);

  if (isChecked || isIndet) {
    // Deselect entity + all children
    next.delete(entityId);
    for (const child of children) next.delete(child.id);
  } else {
    // Select entity + all children
    next.add(entityId);
    for (const child of children) next.add(child.id);
  }

  return next;
}

/**
 * Validates a role against its enterprise's available entities/features.
 * Returns which entities/features are now invalid.
 */
export function validateRoleIntegrity(
  role: Role,
  enterprise: Enterprise
): RoleIntegrityResult {
  const removedEntityIds: string[] = [];
  const removedFeatureIds: Array<{ entityId: string; featureId: string }> = [];

  for (const entityId of Object.keys(role.permissions)) {
    if (!enterprise.availableEntities.includes(entityId)) {
      removedEntityIds.push(entityId);
    }
  }

  for (const [entityId, featureMap] of Object.entries(role.features)) {
    const availableFeatures = enterprise.availableFeatures[entityId] ?? [];
    for (const featureId of Object.keys(featureMap)) {
      if (!availableFeatures.includes(featureId)) {
        removedFeatureIds.push({ entityId, featureId });
      }
    }
  }

  return {
    isValid: removedEntityIds.length === 0 && removedFeatureIds.length === 0,
    removedEntityIds,
    removedFeatureIds,
  };
}

/**
 * Prune a role's permissions/features to match the enterprise's current availability.
 */
export function pruneRole(role: Role, enterprise: Enterprise): Role {
  const validEntityIds = enterprise.availableEntities;

  const permissions = Object.fromEntries(
    Object.entries(role.permissions).filter(([id]) => validEntityIds.includes(id))
  );

  const features = Object.fromEntries(
    Object.entries(role.features)
      .filter(([entityId]) => validEntityIds.includes(entityId))
      .map(([entityId, featureMap]) => {
        const availableFeatures = enterprise.availableFeatures[entityId] ?? [];
        const prunedFeatures = Object.fromEntries(
          Object.entries(featureMap).filter(([fId]) => availableFeatures.includes(fId))
        );
        return [entityId, prunedFeatures];
      })
  );

  return { ...role, permissions, features, stale: false };
}

function formatFeatureLabel(id: string): string {
  return id
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * Get EntityDefinition objects for a list of entity IDs.
 */
export function getEntityDefinitions(ids: string[]): EntityDefinition[] {
  return ids
    .map((id) => ENTITY_MAP[id])
    .filter((e): e is EntityDefinition => Boolean(e));
}

/**
 * Get all entities from master list by IDs.
 */
export function getMasterEntitiesByIds(ids: string[]): EntityDefinition[] {
  return ENTITY_MASTER_LIST.filter((e) => ids.includes(e.id));
}
