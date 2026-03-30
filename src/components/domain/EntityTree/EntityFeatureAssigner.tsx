'use client';

import React, { useMemo, useCallback } from 'react';
import { TreeSelect } from '@/components/primitives/TreeSelect';
import type { EntityDefinition, EntityFeatureMap } from '@/lib/types';
import {
  buildEntityFeatureNodes,
  computeCheckedSetFromSelection,
  computeIndeterminateSet,
  deriveSelectionFromCheckedSet,
} from './entity-tree-utils';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ENTITY_MAP, FEATURE_LABELS } from '@/lib/constants';

interface EntityFeatureAssignerProps {
  availableEntities: EntityDefinition[];
  availableFeatures: Record<string, string[]>;
  selectedEntityIds: string[];
  assignments: EntityFeatureMap;
  onChange: (assignments: EntityFeatureMap) => void;
  disabled?: boolean;
}

/**
 * Used in RoleBuilder Step 3: Enterprise Admin assigns features per entity,
 * including toggling enabled + setting an optional value for each feature.
 */
export function EntityFeatureAssigner({
  availableEntities,
  availableFeatures,
  selectedEntityIds,
  assignments,
  onChange,
  disabled = false,
}: EntityFeatureAssignerProps) {
  // Only show entities that are in selectedEntityIds
  const scopedEntities = useMemo(
    () => availableEntities.filter((e) => selectedEntityIds.includes(e.id)),
    [availableEntities, selectedEntityIds]
  );

  const nodes = useMemo(
    () => buildEntityFeatureNodes(scopedEntities, availableFeatures),
    [scopedEntities, availableFeatures]
  );

  // Convert EntityFeatureMap to the selectedFeatures shape for the tree
  const selectedFeatures = useMemo(() => {
    const out: Record<string, string[]> = {};
    for (const [entityId, fMap] of Object.entries(assignments)) {
      out[entityId] = Object.entries(fMap)
        .filter(([, a]) => a.enabled)
        .map(([fId]) => fId);
    }
    return out;
  }, [assignments]);

  const checked = useMemo(
    () =>
      computeCheckedSetFromSelection(
        selectedEntityIds,
        selectedFeatures,
        availableFeatures,
        availableEntities
      ),
    [selectedEntityIds, selectedFeatures, availableFeatures, availableEntities]
  );

  const indeterminate = useMemo(() => computeIndeterminateSet(nodes, checked), [nodes, checked]);

  const handleCheck = useCallback(
    (nodeId: string, isCurrentlyChecked: boolean) => {
      const next = new Set(checked);
      const node = nodes.find((n) => n.id === nodeId);

      if (node && node.children) {
        // Entity-level toggle
        if (isCurrentlyChecked || indeterminate.has(nodeId)) {
          next.delete(nodeId);
          node.children.forEach((c) => next.delete(c.id));
        } else {
          next.add(nodeId);
          node.children.forEach((c) => next.add(c.id));
        }
      } else {
        if (isCurrentlyChecked) {
          next.delete(nodeId);
        } else {
          next.add(nodeId);
        }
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

      const { selectedEntityIds: _ids, selectedFeatures: newSelectedFeatures } =
        deriveSelectionFromCheckedSet(next, nodes);

      // Build new assignments preserving existing values
      const newAssignments: EntityFeatureMap = { ...assignments };
      for (const entityId of selectedEntityIds) {
        const entityAvailFeatures = availableFeatures[entityId] ?? [];
        const enabledFeatures = newSelectedFeatures[entityId] ?? [];
        newAssignments[entityId] = {};
        for (const fId of entityAvailFeatures) {
          const existing = assignments[entityId]?.[fId];
          newAssignments[entityId][fId] = {
            enabled: enabledFeatures.includes(fId),
            value: existing?.value ?? null,
          };
        }
      }

      onChange(newAssignments);
    },
    [checked, indeterminate, nodes, assignments, onChange, availableFeatures, selectedEntityIds]
  );

  const handleValueChange = useCallback(
    (entityId: string, featureId: string, value: string) => {
      const updated: EntityFeatureMap = {
        ...assignments,
        [entityId]: {
          ...assignments[entityId],
          [featureId]: {
            ...assignments[entityId]?.[featureId],
            value: value || null,
          },
        },
      };
      onChange(updated);
    },
    [assignments, onChange]
  );

  if (scopedEntities.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-slate-400">
        No entities selected. Go back to Step 1 to select entities.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <TreeSelect
        nodes={nodes}
        checked={checked}
        indeterminate={indeterminate}
        onCheck={handleCheck}
        disabled={disabled ? new Set(nodes.flatMap((n) => [n.id, ...(n.children?.map((c) => c.id) ?? [])])) : new Set()}
        searchable
        maxHeight="320px"
        aria-label="Assign features for this role"
      />

      {/* Value inputs for enabled features */}
      {selectedEntityIds.map((entityId) => {
        const entityDef = ENTITY_MAP[entityId];
        if (!entityDef) return null;
        const entityFeatures = availableFeatures[entityId] ?? [];
        const enabledFeatures = entityFeatures.filter(
          (fId) => assignments[entityId]?.[fId]?.enabled
        );
        if (enabledFeatures.length === 0) return null;

        return (
          <div key={entityId} className="border rounded-lg p-4 space-y-3">
            <p className="text-sm font-semibold text-slate-700">{entityDef.label} — Feature Values</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {enabledFeatures.map((fId) => (
                <div key={fId} className="space-y-1">
                  <Label className="text-xs text-slate-500">
                    {FEATURE_LABELS[fId] ?? fId} value
                  </Label>
                  <Input
                    placeholder={`e.g. /api/${fId}`}
                    value={assignments[entityId]?.[fId]?.value ?? ''}
                    onChange={(e) => handleValueChange(entityId, fId, e.target.value)}
                    className="h-8 text-sm"
                    disabled={disabled}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
