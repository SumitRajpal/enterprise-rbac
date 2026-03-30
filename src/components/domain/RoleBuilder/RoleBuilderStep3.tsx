'use client';

import React, { useMemo } from 'react';
import { EntityFeatureAssigner } from '@/components/domain/EntityTree/EntityFeatureAssigner';
import { Badge } from '@/components/ui/badge';
import type { Enterprise, EntityFeatureMap } from '@/lib/types';
import { getEntityDefinitions } from '@/lib/entity-utils';
import { ENTITY_MAP, FEATURE_LABELS } from '@/lib/constants';
import { permissionSummary } from '@/lib/permission-cascade';
import type { Permission } from '@/lib/types';

interface RoleBuilderStep3Props {
  enterprise: Enterprise;
  selectedEntityIds: string[];
  permissions: Record<string, Permission>;
  featureAssignments: EntityFeatureMap;
  onFeatureAssignmentsChange: (assignments: EntityFeatureMap) => void;
}

export function RoleBuilderStep3({
  enterprise,
  selectedEntityIds,
  permissions,
  featureAssignments,
  onFeatureAssignmentsChange,
}: RoleBuilderStep3Props) {
  const availableEntities = useMemo(
    () => getEntityDefinitions(enterprise.availableEntities),
    [enterprise.availableEntities]
  );

  const scopedEntities = useMemo(
    () => availableEntities.filter((e) => selectedEntityIds.includes(e.id)),
    [availableEntities, selectedEntityIds]
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-800 mb-1">Assign Features</h2>
        <p className="text-sm text-slate-500">
          Select which optional features are enabled for this role on each entity.
          You can also provide a configuration value (URL, key, etc.) for enabled features.
        </p>
      </div>

      {/* Permission summary */}
      <div className="bg-slate-50 border rounded-lg p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Permission Summary
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {selectedEntityIds.map((entityId) => {
            const entity = ENTITY_MAP[entityId];
            const perm = permissions[entityId];
            if (!entity || !perm) return null;
            return (
              <div key={entityId} className="flex items-center justify-between bg-white border rounded-md px-3 py-2">
                <span className="text-xs font-medium text-slate-700">{entity.label}</span>
                <Badge variant="secondary" className="text-xs font-mono">
                  {permissionSummary(perm)}
                </Badge>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature assignment */}
      <EntityFeatureAssigner
        availableEntities={scopedEntities}
        availableFeatures={enterprise.availableFeatures}
        selectedEntityIds={selectedEntityIds}
        assignments={featureAssignments}
        onChange={onFeatureAssignmentsChange}
      />
    </div>
  );
}
