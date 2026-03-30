import React, { memo } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

export interface TreeNodeData {
  id: string;
  label: string;
  parentId?: string;
  children?: TreeNodeData[];
}

interface TreeNodeProps {
  node: TreeNodeData;
  isChecked: boolean;
  isIndeterminate: boolean;
  isDisabled: boolean;
  isExpanded: boolean;
  depth: number;
  onCheck: (id: string, wasChecked: boolean) => void;
  onExpand: (id: string) => void;
  childNodes?: React.ReactNode;
}

export const TreeNode = memo(function TreeNode({
  node,
  isChecked,
  isIndeterminate,
  isDisabled,
  isExpanded,
  depth,
  onCheck,
  onExpand,
  childNodes,
}: TreeNodeProps) {
  const hasChildren = node.children && node.children.length > 0;
  const indentPx = depth * 20;

  const handleCheck = () => {
    if (isDisabled) return;
    // Pass current state (before toggle) — parent handlers decide add vs remove based on this
    onCheck(node.id, isChecked || isIndeterminate);
  };

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-2 py-1.5 px-2 rounded-md transition-colors',
          'hover:bg-slate-50',
          isDisabled && 'opacity-50 cursor-not-allowed'
        )}
        style={{ paddingLeft: `${indentPx + 8}px` }}
      >
        {/* Expand/collapse toggle */}
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onExpand(node.id)}
            className="p-0.5 rounded hover:bg-slate-200 transition-colors shrink-0"
            aria-label={isExpanded ? `Collapse ${node.label}` : `Expand ${node.label}`}
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            )}
          </button>
        ) : (
          <span className="w-5 shrink-0" />
        )}

        {/* Checkbox — base-ui uses separate `indeterminate` boolean prop */}
        <Checkbox
          id={`tree-${node.id}`}
          checked={isChecked}
          indeterminate={isIndeterminate}
          onCheckedChange={handleCheck}
          disabled={isDisabled}
          aria-label={node.label}
          className="shrink-0"
        />

        {/* Label */}
        <label
          htmlFor={`tree-${node.id}`}
          className={cn(
            'text-sm select-none',
            depth === 0 ? 'font-medium text-slate-800' : 'text-slate-600',
            !isDisabled && 'cursor-pointer'
          )}
        >
          {node.label}
        </label>
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div>{childNodes}</div>
      )}
    </div>
  );
});
