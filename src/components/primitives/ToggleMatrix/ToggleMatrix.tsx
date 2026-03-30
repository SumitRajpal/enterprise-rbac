'use client';

import React, { useCallback } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ToggleMatrixRow, type MatrixRow, type MatrixColumn } from './ToggleMatrixRow';
import { cn } from '@/lib/utils';

export interface ToggleMatrixProps {
  rows: MatrixRow[];
  columns: MatrixColumn[];
  onToggle: (rowId: string, columnId: string, value: boolean) => void;
  disabledCells?: Record<string, Set<string>>; // rowId → disabled columnIds
  className?: string;
  maxHeight?: string;
  'aria-label'?: string;
}

export function ToggleMatrix({
  rows,
  columns,
  onToggle,
  disabledCells = {},
  className,
  maxHeight = '500px',
  'aria-label': ariaLabel,
}: ToggleMatrixProps) {
  const handleColumnToggleAll = useCallback(
    (columnId: string, value: boolean) => {
      rows.forEach((row) => {
        const disabled = disabledCells[row.id];
        if (!disabled?.has(columnId)) {
          onToggle(row.id, columnId, value);
        }
      });
    },
    [rows, disabledCells, onToggle]
  );

  const isColumnAllChecked = (columnId: string) =>
    rows.every((r) => r.cells[columnId] === true);

  return (
    <div className={cn('border rounded-lg overflow-hidden bg-white', className)}>
      <ScrollArea style={{ maxHeight }}>
        <table
          className="w-full border-collapse"
          role="grid"
          aria-label={ariaLabel ?? 'Toggle matrix'}
        >
          <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
            <tr>
              <th className="py-3 px-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-48">
                Entity
              </th>
              {columns.map((col) => (
                <th
                  key={col.id}
                  className="py-3 px-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  scope="col"
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <span>{col.label}</span>
                    <button
                      type="button"
                      onClick={() => handleColumnToggleAll(col.id, !isColumnAllChecked(col.id))}
                      className="text-xs font-normal text-indigo-500 hover:text-indigo-700 transition-colors"
                      title={`Toggle all ${col.label}`}
                    >
                      {isColumnAllChecked(col.id) ? 'Clear all' : 'Select all'}
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="py-8 text-center text-sm text-slate-400"
                >
                  No entities selected
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <ToggleMatrixRow
                  key={row.id}
                  row={row}
                  columns={columns}
                  onToggle={onToggle}
                  disabledCells={disabledCells[row.id]}
                  isEven={idx % 2 === 1}
                />
              ))
            )}
          </tbody>
        </table>
      </ScrollArea>
    </div>
  );
}
