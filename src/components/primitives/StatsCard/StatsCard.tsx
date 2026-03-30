import React, { memo } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export interface StatsCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    label: string;
    direction: 'up' | 'down' | 'neutral';
  };
  loading?: boolean;
  className?: string;
  accentColor?: string;
  iconBg?: string;
}

/** Maps Tailwind accentColor classes → actual RGBA for the top-right glow */
const glowMap: Record<string, string> = {
  'bg-indigo-50':  'rgba(99,  102, 241, 0.10)',
  'bg-violet-50':  'rgba(139,  92, 246, 0.10)',
  'bg-purple-50':  'rgba(168,  85, 247, 0.10)',
  'bg-blue-50':    'rgba( 59, 130, 246, 0.10)',
  'bg-emerald-50': 'rgba( 16, 185, 129, 0.10)',
  'bg-rose-50':    'rgba(244,  63,  94, 0.10)',
  'bg-amber-50':   'rgba(245, 158,  11, 0.10)',
};

export const StatsCard = memo(function StatsCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  loading = false,
  className,
  accentColor = 'bg-violet-50',
  iconBg,
}: StatsCardProps) {
  const glow = glowMap[accentColor] ?? 'rgba(99,102,241,0.08)';

  const trendIcon =
    trend?.direction === 'up'   ? TrendingUp   :
    trend?.direction === 'down' ? TrendingDown  : Minus;

  const trendColor =
    trend?.direction === 'up'   ? 'text-emerald-600 bg-emerald-50' :
    trend?.direction === 'down' ? 'text-red-500 bg-red-50'         :
    'text-slate-500 bg-slate-100';

  const TrendIcon = trendIcon;

  return (
    <div className={cn(
      'relative bg-white rounded-2xl border border-slate-100 shadow-sm p-5 overflow-hidden',
      'hover:shadow-md hover:border-slate-200 transition-all duration-200',
      className,
    )}>
      {/* Theme-matched top-right radial glow */}
      <div
        className="absolute top-0 right-0 w-28 h-28 -translate-y-8 translate-x-8 pointer-events-none rounded-full"
        style={{ background: `radial-gradient(circle, ${glow} 0%, transparent 70%)` }}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest truncate">
            {title}
          </p>

          {loading ? (
            <div className="h-8 w-20 bg-slate-100 rounded-lg animate-pulse mt-2" />
          ) : (
            <p className="text-3xl font-extrabold text-slate-900 mt-1.5 leading-none tracking-tight">
              {value}
            </p>
          )}

          {subtitle && !loading && (
            <p className="text-[12px] text-slate-400 mt-1.5 truncate">{subtitle}</p>
          )}

          {trend && !loading && (
            <div className={cn(
              'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold mt-3',
              trendColor,
            )}>
              <TrendIcon className="h-3 w-3" />
              {trend.value > 0 ? '+' : ''}{trend.value}% {trend.label}
            </div>
          )}
        </div>

        {icon && (
          <div className={cn(
            'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
            iconBg ?? accentColor,
          )}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
});
