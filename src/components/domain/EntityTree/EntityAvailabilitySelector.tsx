'use client';

import React, { useMemo, useCallback } from 'react';
import { TreeSelect } from '@/components/primitives/TreeSelect';
import type { EntityDefinition } from '@/lib/types';
import {
  buildEntityFeatureNodes,
  computeCheckedSetFromSelection,
  computeIndeterminateSet,
  deriveSelectionFromCheckedSet,
} from './entity-tree-utils';

interface EntityAvailabilitySelectorProps {
  allEntities: EntityDefinition[];
  selectedEntityIds: string[];
  selectedFeatures: Record<string, string[]>;
  onChange: (entityIds: string[], features: Record<string, string[]>) => void;
  disabled?: boolean;
}

/**
 * Used by Super Admin to assign which entities + features are available to an enterprise.
 * Shows all 20 entities with their 6 features as a tree checkbox.
 */
export function EntityAvailabilitySelector({
  allEntities,
  selectedEntityIds,
  selectedFeatures,
  onChange,
  disabled = false,
}: EntityAvailabilitySelectorProps) {
  const nodes = useMemo(
    () => buildEntityFeatureNodes(allEntities),
    [allEntities]
  );

  const availableFeatures = useMemo(
    () => Object.fromEntries(allEntities.map((e) => [e.id, e.features])),
    [allEntities]
  );

  const checked = useMemo(
    () =>
      computeCheckedSetFromSelection(
        selectedEntityIds,
        selectedFeatures,
        availableFeatures,
        allEntities
      ),
    [selectedEntityIds, selectedFeatures, availableFeatures, allEntities]
  );

  const indeterminate = useMemo(() => computeIndeterminateSet(nodes, checked), [nodes, checked]);

  const handleCheck = useCallback(
    (nodeId: string, isCurrentlyChecked: boolean) => {
      const next = new Set(checked);
      const node = nodes.find((n) => n.id === nodeId);

      if (node && node.children) {
        // Entity-level toggle
        if (isCurrentlyChecked || indeterminate.has(nodeId)) {
          // Was checked or indeterminate → deselect all
          next.delete(nodeId);
          node.children.forEach((c) => next.delete(c.id));
        } else {
          // Was unchecked → select all
          next.add(nodeId);
          node.children.forEach((c) => next.add(c.id));
        }
      } else {
        // Feature-level toggle
        if (isCurrentlyChecked) {
          next.delete(nodeId);
        } else {
          next.add(nodeId);
        }
        // Re-compute entity checked state
        const entityId = nodeId.split('::')[0];
        const entityNode = nodes.find((n) => n.id === entityId);
        if (entityNode?.children) {
          const allFeatureChecked = entityNode.children.every((c) =>
            c.id === nodeId ? !isCurrentlyChecked : next.has(c.id)
          );
          if (allFeatureChecked) next.add(entityId);
          else next.delete(entityId);
        }
      }

      const { selectedEntityIds: newIds, selectedFeatures: newFeatures } =
        deriveSelectionFromCheckedSet(next, nodes);
      onChange(newIds, newFeatures);
    },
    [checked, indeterminate, nodes, onChange]
  );

  return (
    <TreeSelect
      nodes={nodes}
      checked={checked}
      indeterminate={indeterminate}
      onCheck={handleCheck}
      disabled={disabled ? new Set(nodes.flatMap((n) => [n.id, ...(n.children?.map((c) => c.id) ?? [])])) : new Set()}
      searchable
      maxHeight="480px"
      aria-label="Select available entities and features"
    />
  );
}
