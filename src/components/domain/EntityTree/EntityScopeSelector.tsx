'use client';

import React, { useMemo, useCallback } from 'react';
import { TreeSelect } from '@/components/primitives/TreeSelect';
import type { EntityDefinition } from '@/lib/types';
import { buildEntityOnlyNodes, computeEntityOnlyChecked } from './entity-tree-utils';

interface EntityScopeSelectorProps {
  availableEntities: EntityDefinition[];
  selectedEntityIds: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}

/**
 * Used in RoleBuilder Step 1: Enterprise Admin picks which entities this role can access.
 * Entity-only mode — no feature children shown.
 */
export function EntityScopeSelector({
  availableEntities,
  selectedEntityIds,
  onChange,
  disabled = false,
}: EntityScopeSelectorProps) {
  const nodes = useMemo(() => buildEntityOnlyNodes(availableEntities), [availableEntities]);

  const checked = useMemo(
    () => computeEntityOnlyChecked(selectedEntityIds),
    [selectedEntityIds]
  );

  const handleCheck = useCallback(
    (nodeId: string, isChecked: boolean) => {
      let next: string[];
      if (isChecked) {
        next = selectedEntityIds.filter((id) => id !== nodeId);
      } else {
        next = [...selectedEntityIds, nodeId];
      }
      onChange(next);
    },
    [selectedEntityIds, onChange]
  );

  return (
    <TreeSelect
      nodes={nodes}
      checked={checked}
      indeterminate={new Set()}
      onCheck={handleCheck}
      disabled={disabled ? new Set(nodes.map((n) => n.id)) : new Set()}
      searchable
      maxHeight="400px"
      aria-label="Select entities for this role"
    />
  );
}
