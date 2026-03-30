import React, { memo } from 'react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import type { PermissionKey } from '@/lib/types';
import { PERMISSION_KEYS, PERMISSION_LABELS } from '@/lib/constants';

interface PermissionRowProps {
  entityId: string;
  entityLabel: string;
  read: boolean;
  write: boolean;
  edit: boolean;
  delete: boolean;
  disabledRead: boolean;
  disabledWrite: boolean;
  disabledEdit: boolean;
  disabledDelete: boolean;
  onToggle: (key: PermissionKey, value: boolean) => void;
  isEven?: boolean;
  readOnly?: boolean;
}

export const PermissionRow = memo(function PermissionRow({
  entityId,
  entityLabel,
  read,
  write,
  edit,
  delete: del,
  disabledRead,
  disabledWrite,
  disabledEdit,
  disabledDelete,
  onToggle,
  isEven = false,
  readOnly = false,
}: PermissionRowProps) {
  const values: Record<PermissionKey, boolean> = { read, write, edit, delete: del };
  const disabledMap: Record<PermissionKey, boolean> = {
    read: disabledRead,
    write: disabledWrite,
    edit: disabledEdit,
    delete: disabledDelete,
  };

  return (
    <tr className={cn('border-b border-slate-100 last:border-0', isEven && 'bg-slate-50/50')}>
      <td className="py-3 px-4 text-sm font-medium text-slate-700 w-48">
        {entityLabel}
      </td>
      {PERMISSION_KEYS.map((key) => (
        <td key={key} className="py-3 px-4 text-center">
          <Switch
            id={`perm-${entityId}-${key}`}
            checked={values[key]}
            onCheckedChange={(v) => onToggle(key, v)}
            disabled={disabledMap[key] || readOnly}
            aria-label={`${entityLabel} ${PERMISSION_LABELS[key]}`}
            aria-checked={values[key]}
          />
        </td>
      ))}
    </tr>
  );
});
