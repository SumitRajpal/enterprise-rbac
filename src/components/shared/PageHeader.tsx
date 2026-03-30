import React from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4 pb-6 border-b border-slate-100', className)}>
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-slate-400 mt-1 font-medium">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-3 shrink-0 ml-4">{actions}</div>
      )}
    </div>
  );
}
