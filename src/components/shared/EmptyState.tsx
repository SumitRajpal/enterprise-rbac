import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-4 text-center', className)}>
      {icon && (
        <div className={cn(
          'w-14 h-14 rounded-2xl flex items-center justify-center mb-5',
          'bg-linear-to-br from-slate-100 to-slate-50',
          'border border-slate-200/60 shadow-sm',
          'text-slate-400',
        )}>
          {icon}
        </div>
      )}
      <h3 className="text-[15px] font-bold text-slate-700 mb-1.5">{title}</h3>
      {description && (
        <p className="text-sm text-slate-400 max-w-xs leading-relaxed">{description}</p>
      )}
      {action && (
        <Button
          onClick={action.onClick}
          size="sm"
          className="mt-5 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-sm text-white font-semibold"
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}
