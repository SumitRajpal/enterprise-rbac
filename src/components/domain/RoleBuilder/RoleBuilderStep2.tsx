'use client';

import React, { useMemo } from 'react';
import { PermissionMatrix } from '@/components/domain/PermissionMatrix';
import type { Permission, PermissionKey } from '@/lib/types';
import { defaultPermission } from '@/lib/permission-cascade';
import { ENTITY_MAP } from '@/lib/constants';

interface RoleBuilderStep2Props {
  selectedEntityIds: string[];
  permissions: Record<string, Permission>;
  onPermissionChange: (entityId: string, key: PermissionKey, value: boolean) => void;
  stepError?: string | null;
}

export function RoleBuilderStep2({
  selectedEntityIds,
  permissions,
  onPermissionChange,
  stepError,
}: RoleBuilderStep2Props) {
  const rows = useMemo(
    () =>
      selectedEntityIds.map((entityId) => ({
        entityId,
        entityLabel: ENTITY_MAP[entityId]?.label ?? entityId,
        permission: permissions[entityId] ?? defaultPermission(),
      })),
    [selectedEntityIds, permissions]
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-800 mb-1">Set Permissions</h2>
        <p className="text-sm text-slate-500">
          Define what CRUD operations this role can perform on each entity.
          Enabling Write, Edit or Delete automatically enables Read.
        </p>
      </div>

      <PermissionMatrix
        rows={rows}
        onChange={onPermissionChange}
        maxHeight="400px"
      />

      {stepError && (
        <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {stepError}
        </p>
      )}
    </div>
  );
}
