import type { EntityDefinition } from '@/lib/types';
import type { TreeNodeData } from '@/components/primitives/TreeSelect/TreeNode';
import { FEATURE_LABELS } from '@/lib/constants';

/**
 * Build tree nodes from entity definitions with feature children.
 * Used by EntityAvailabilitySelector and EntityFeatureAssigner.
 */
export function buildEntityFeatureNodes(
  entities: EntityDefinition[],
  availableFeatures?: Record<string, string[]>
): TreeNodeData[] {
  return entities.map((entity) => {
    const featureIds = availableFeatures?.[entity.id] ?? entity.features;
    const children: TreeNodeData[] = featureIds.map((fId) => ({
      id: `${entity.id}::${fId}`,
      label: FEATURE_LABELS[fId] ?? fId.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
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
 * Used by EntityScopeSelector (RoleBuilder Step 1).
 */
export function buildEntityOnlyNodes(entities: EntityDefinition[]): TreeNodeData[] {
  return entities.map((entity) => ({
    id: entity.id,
    label: entity.label,
  }));
}

/**
 * Compute the Set of checked leaf IDs from selectedEntityIds + selectedFeatures.
 * Entity node is in checked set only if ALL its available features are selected.
 */
export function computeCheckedSetFromSelection(
  selectedEntityIds: string[],
  selectedFeatures: Record<string, string[]>,
  availableFeatures: Record<string, string[]>,
  entityDefinitions: EntityDefinition[]
): Set<string> {
  const checked = new Set<string>();

  for (const entityId of selectedEntityIds) {
    const entityDef = entityDefinitions.find((e) => e.id === entityId);
    const available = availableFeatures[entityId] ?? entityDef?.features ?? [];
    const selected = selectedFeatures[entityId] ?? [];

    for (const fId of selected) {
      checked.add(`${entityId}::${fId}`);
    }

    // Entity row is "fully checked" only if all available features are selected
    if (available.length > 0 && available.every((f) => selected.includes(f))) {
      checked.add(entityId);
    }
  }

  return checked;
}

/**
 * Compute entity-only checked set (no features involved).
 * Used by EntityScopeSelector.
 */
export function computeEntityOnlyChecked(selectedEntityIds: string[]): Set<string> {
  return new Set(selectedEntityIds);
}

/**
 * Compute indeterminate set: entity nodes where some (not all) features are checked.
 */
export function computeIndeterminateSet(
  nodes: TreeNodeData[],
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
 * Convert a checked Set back to the canonical { selectedEntityIds, selectedFeatures } shape.
 */
export function deriveSelectionFromCheckedSet(
  checked: Set<string>,
  nodes: TreeNodeData[]
): { selectedEntityIds: string[]; selectedFeatures: Record<string, string[]> } {
  const selectedEntityIds: string[] = [];
  const selectedFeatures: Record<string, string[]> = {};

  for (const node of nodes) {
    const entityId = node.id;
    const children = node.children ?? [];

    if (children.length === 0) {
      // Entity-only mode: entity itself is directly checked
      if (checked.has(entityId)) {
        selectedEntityIds.push(entityId);
      }
      continue;
    }

    const selectedChildFeatures = children
      .filter((c) => checked.has(c.id))
      .map((c) => c.id.split('::')[1]);

    const entityIsFullyChecked = checked.has(entityId);

    if (selectedChildFeatures.length > 0 || entityIsFullyChecked) {
      selectedEntityIds.push(entityId);
      // If entity checkbox is directly checked (all children implied), include all
      selectedFeatures[entityId] = entityIsFullyChecked
        ? children.map((c) => c.id.split('::')[1])
        : selectedChildFeatures;
    }
  }

  return { selectedEntityIds, selectedFeatures };
}
