'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { TreeNode, type TreeNodeData } from './TreeNode';
import { cn } from '@/lib/utils';

export interface TreeSelectProps {
  nodes: TreeNodeData[];
  checked: Set<string>;
  indeterminate: Set<string>;
  onCheck: (id: string, checked: boolean) => void;
  onExpand?: (id: string) => void;
  disabled?: Set<string>;
  searchable?: boolean;
  className?: string;
  maxHeight?: string;
  'aria-label'?: string;
}

export function TreeSelect({
  nodes,
  checked,
  indeterminate,
  onCheck,
  disabled = new Set(),
  searchable = false,
  className,
  maxHeight = '400px',
  'aria-label': ariaLabel,
}: TreeSelectProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(nodes.map((n) => n.id)));
  const [filter, setFilter] = useState('');

  const handleExpand = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const filteredNodes = useMemo(() => {
    if (!filter.trim()) return nodes;
    const q = filter.toLowerCase();
    return nodes
      .map((node) => {
        const entityMatch = node.label.toLowerCase().includes(q);
        const matchingChildren = (node.children ?? []).filter((c) =>
          c.label.toLowerCase().includes(q)
        );
        if (entityMatch) return node;
        if (matchingChildren.length > 0) {
          return { ...node, children: matchingChildren };
        }
        return null;
      })
      .filter((n): n is TreeNodeData => n !== null);
  }, [nodes, filter]);

  // Auto-expand filtered nodes
  const expandedSet = useMemo(() => {
    if (!filter.trim()) return expanded;
    return new Set([...expanded, ...filteredNodes.map((n) => n.id)]);
  }, [filter, expanded, filteredNodes]);

  const renderNode = useCallback(
    (node: TreeNodeData, depth: number): React.ReactNode => {
      const isExpanded = expandedSet.has(node.id);
      const childNodes = node.children?.map((child) => renderNode(child, depth + 1));

      return (
        <TreeNode
          key={node.id}
          node={node}
          isChecked={checked.has(node.id)}
          isIndeterminate={indeterminate.has(node.id)}
          isDisabled={disabled.has(node.id)}
          isExpanded={isExpanded}
          depth={depth}
          onCheck={onCheck}
          onExpand={handleExpand}
          childNodes={childNodes}
        />
      );
    },
    [checked, indeterminate, disabled, onCheck, handleExpand, expandedSet]
  );

  return (
    <div
      className={cn('rounded-xl border border-slate-200 bg-white', className)}
      role="tree"
      aria-label={ariaLabel ?? 'Tree select'}
    >
      {searchable && (
        <div className="p-2 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            <Input
              placeholder="Search entities…"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="h-8 pl-8 text-sm bg-slate-50 border-slate-200 rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Plain scrollable div — avoids @base-ui ScrollArea height/overflow issues */}
      <div
        className="overflow-y-auto overscroll-contain p-2"
        style={{ maxHeight }}
      >
        <div className="space-y-0.5">
          {filteredNodes.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">No items found</p>
          ) : (
            filteredNodes.map((node) => renderNode(node, 0))
          )}
        </div>
      </div>
    </div>
  );
}
