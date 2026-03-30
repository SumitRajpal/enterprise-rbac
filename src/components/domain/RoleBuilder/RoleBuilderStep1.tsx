'use client';

import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { EntityScopeSelector } from '@/components/domain/EntityTree/EntityScopeSelector';
import type { EntityDefinition } from '@/lib/types';
import { cn } from '@/lib/utils';

interface RoleBuilderStep1Props {
  roleName: string;
  onRoleNameChange: (name: string) => void;
  availableEntities: EntityDefinition[];
  selectedEntityIds: string[];
  onSelectedEntitiesChange: (ids: string[]) => void;
  stepError?: string | null;
}

export function RoleBuilderStep1({
  roleName,
  onRoleNameChange,
  availableEntities,
  selectedEntityIds,
  onSelectedEntitiesChange,
  stepError,
}: RoleBuilderStep1Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-800 mb-1">Role Details</h2>
        <p className="text-sm text-slate-500">
          Give this role a name and select which entities it can access.
        </p>
      </div>

      {/* Role name */}
      <div className="space-y-2">
        <Label htmlFor="role-name">
          Role name <span className="text-red-500">*</span>
        </Label>
        <Input
          id="role-name"
          placeholder="e.g. Content Editor, Viewer, Instructor"
          value={roleName}
          onChange={(e) => onRoleNameChange(e.target.value)}
          className={cn(stepError?.includes('name') && 'border-red-400')}
          maxLength={60}
        />
      </div>

      {/* Entity selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>
            Accessible entities <span className="text-red-500">*</span>
          </Label>
          <span className="text-xs text-slate-400">
            {selectedEntityIds.length} of {availableEntities.length} selected
          </span>
        </div>
        <EntityScopeSelector
          availableEntities={availableEntities}
          selectedEntityIds={selectedEntityIds}
          onChange={onSelectedEntitiesChange}
        />
      </div>

      {stepError && (
        <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {stepError}
        </p>
      )}
    </div>
  );
}
