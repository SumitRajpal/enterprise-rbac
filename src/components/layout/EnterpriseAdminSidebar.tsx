'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Shield,
  LogOut,
  Users,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useCurrentEnterprise } from '@/hooks/useRoles';

function getInitials(name: string): string {
  return name
    .split(/[\s_]/)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('');
}

export function EnterpriseAdminSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { logout, session } = useAuth();
  const enterprise = useCurrentEnterprise();

  const navItems = [
    { href: '/enterprise/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/enterprise/roles', label: 'Roles', icon: Users },
  ];

  return (
    <aside
      className={cn(
        'relative flex flex-col shrink-0 transition-all duration-300 ease-in-out',
        'bg-violet-950 border-r border-violet-900',
        collapsed ? 'w-16' : 'w-55',
      )}
    >
      {/* Subtle gradient at top */}
      <div className="absolute top-0 left-0 right-0 h-48 bg-linear-to-b from-violet-400/20 to-transparent pointer-events-none" />

      {/* ── Brand ── */}
      <div className={cn(
        'relative flex items-center border-b border-violet-900 transition-all duration-300',
        collapsed ? 'justify-center px-3 py-4.5' : 'gap-3 px-5 py-4.5',
      )}>
        <div className={cn(
          'flex items-center justify-center shrink-0 rounded-xl shadow-lg',
          'bg-linear-to-br from-violet-500 to-purple-600',
          'shadow-violet-500/20',
          collapsed ? 'w-9 h-9' : 'w-8 h-8',
        )}>
          <Shield className="h-4 w-4 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden leading-tight">
            <p className="text-[13px] font-bold text-white truncate">
              {enterprise?.name ?? 'Enterprise'}
            </p>
            <p className="text-[11px] text-white/30 truncate">Admin Portal</p>
          </div>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 px-2.5 py-4 space-y-0.5">
        {!collapsed && (
          <p className="px-3 mb-2 text-[10px] font-bold text-white/20 uppercase tracking-[0.12em]">
            Navigation
          </p>
        )}
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={cn(
                'relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium',
                'transition-all duration-150 group',
                isActive
                  ? 'bg-white/8 text-white'
                  : 'text-white/40 hover:bg-white/5 hover:text-white/80',
                collapsed && 'justify-center px-2',
              )}
            >
              {/* Active indicator bar */}
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.75 h-5 rounded-r-full bg-linear-to-b from-violet-400 to-purple-500" />
              )}
              <Icon className={cn(
                'h-3.75 w-3.75 shrink-0 transition-colors',
                isActive ? 'text-violet-400' : 'text-white/30 group-hover:text-white/60',
              )} />
              {!collapsed && <span className="truncate">{label}</span>}
              {!collapsed && isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-400" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* ── User section ── */}
      <div className="border-t border-violet-900 p-2.5 space-y-0.5">
        {!collapsed && session && (
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-0.5">
            <div className={cn(
              'w-7 h-7 rounded-lg bg-linear-to-br from-violet-500 to-purple-600',
              'flex items-center justify-center text-white text-[10px] font-extrabold shrink-0',
              'shadow-sm shadow-violet-500/20',
            )}>
              {getInitials(session.username)}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-[12px] font-semibold text-white/90 truncate leading-tight">{session.username}</p>
              <p className="text-[11px] text-white/25 truncate">Enterprise Admin</p>
            </div>
          </div>
        )}

        {collapsed && session && (
          <div className="flex justify-center py-1 mb-0.5">
            <div className={cn(
              'w-8 h-8 rounded-lg bg-linear-to-br from-violet-500 to-purple-600',
              'flex items-center justify-center text-white text-[10px] font-extrabold',
              'shadow-sm shadow-violet-500/20',
            )}>
              {getInitials(session.username)}
            </div>
          </div>
        )}

        <button
          onClick={logout}
          title="Sign out"
          className={cn(
            'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium',
            'text-white/25 hover:bg-white/5 hover:text-white/70',
            'transition-all duration-150 group',
            collapsed && 'justify-center px-2',
          )}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0 group-hover:text-red-400 transition-colors" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>

      {/* ── Collapse toggle ── */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className={cn(
          'absolute -right-3 top-5.5 w-6 h-6 rounded-full z-20',
          'bg-violet-900 border border-violet-700',
          'flex items-center justify-center',
          'text-white/40 hover:text-white/90 hover:border-white/25',
          'shadow-lg transition-all duration-200',
        )}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed
          ? <ChevronRight className="h-3 w-3" />
          : <ChevronLeft className="h-3 w-3" />}
      </button>
    </aside>
  );
}
