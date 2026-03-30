import React, { memo } from 'react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

export interface MatrixColumn {
  id: string;
  label: string;
}

export interface MatrixRow {
  id: string;
  label: string;
  cells: Record<string, boolean>;
}

interface ToggleMatrixRowProps {
  row: MatrixRow;
  columns: MatrixColumn[];
  onToggle: (rowId: string, columnId: string, value: boolean) => void;
  disabledCells?: Set<string>;
  isEven?: boolean;
}

export const ToggleMatrixRow = memo(function ToggleMatrixRow({
  row,
  columns,
  onToggle,
  disabledCells = new Set(),
  isEven = false,
}: ToggleMatrixRowProps) {
  return (
    <tr className={cn('border-b border-slate-100 last:border-0', isEven && 'bg-slate-50/50')}>
      <td className="py-3 px-4 text-sm font-medium text-slate-700 w-48">
        {row.label}
      </td>
      {columns.map((col) => {
        const isDisabled = disabledCells.has(col.id);
        const isChecked = row.cells[col.id] ?? false;

        return (
          <td key={col.id} className="py-3 px-4 text-center">
            <Switch
              checked={isChecked}
              onCheckedChange={(v) => onToggle(row.id, col.id, v)}
              disabled={isDisabled}
              aria-label={`${row.label} ${col.label}`}
              aria-checked={isChecked}
            />
          </td>
        );
      })}
    </tr>
  );
});
