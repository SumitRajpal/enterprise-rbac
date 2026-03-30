'use client';

import React, { useCallback } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PermissionRow } from './PermissionRow';
import type { Permission, PermissionKey } from '@/lib/types';
import { PERMISSION_KEYS, PERMISSION_LABELS } from '@/lib/constants';
import { getDisabledPermissions } from '@/lib/permission-cascade';
import { ENTITY_MAP } from '@/lib/constants';
import { cn } from '@/lib/utils';

export interface PermissionMatrixRow {
  entityId: string;
  entityLabel: string;
  permission: Permission;
}

export interface PermissionMatrixProps {
  rows: PermissionMatrixRow[];
  onChange: (entityId: string, key: PermissionKey, value: boolean) => void;
  readOnly?: boolean;
  className?: string;
  maxHeight?: string;
}

export function PermissionMatrix({
  rows,
  onChange,
  readOnly = false,
  className,
  maxHeight = '480px',
}: PermissionMatrixProps) {
  const handleColumnToggleAll = useCallback(
    (key: PermissionKey, value: boolean) => {
      rows.forEach((row) => {
        const disabled = getDisabledPermissions(row.permission);
        if (!disabled.has(key)) {
          onChange(row.entityId, key, value);
        }
      });
    },
    [rows, onChange]
  );

  const isColumnAllChecked = (key: PermissionKey) =>
    rows.every((r) => r.permission[key] === true);

  return (
    <div className={cn('border rounded-lg overflow-hidden bg-white', className)}>
      <ScrollArea style={{ maxHeight }}>
        <table
          className="w-full border-collapse"
          role="grid"
          aria-label="Permission Matrix"
        >
          <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
            <tr>
              <th className="py-3 px-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-48">
                Entity
              </th>
              {PERMISSION_KEYS.map((key) => (
                <th
                  key={key}
                  className="py-3 px-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  scope="col"
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <span>{PERMISSION_LABELS[key]}</span>
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => handleColumnToggleAll(key, !isColumnAllChecked(key))}
                        className="text-xs font-normal text-indigo-500 hover:text-indigo-700 transition-colors"
                        title={`Toggle all ${PERMISSION_LABELS[key]}`}
                      >
                        {isColumnAllChecked(key) ? 'Clear' : 'All'}
                      </button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={PERMISSION_KEYS.length + 1}
                  className="py-8 text-center text-sm text-slate-400"
                >
                  No entities selected
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const disabled = getDisabledPermissions(row.permission);
                return (
                  <PermissionRow
                    key={row.entityId}
                    entityId={row.entityId}
                    entityLabel={row.entityLabel}
                    read={row.permission.read}
                    write={row.permission.write}
                    edit={row.permission.edit}
                    delete={row.permission.delete}
                    disabledRead={false}
                    disabledWrite={disabled.has('write')}
                    disabledEdit={disabled.has('edit')}
                    disabledDelete={disabled.has('delete')}
                    onToggle={(key, value) => onChange(row.entityId, key, value)}
                    isEven={idx % 2 === 1}
                    readOnly={readOnly}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </ScrollArea>
    </div>
  );
}
