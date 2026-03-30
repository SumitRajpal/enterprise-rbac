'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Bell, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

function generateBreadcrumbs(pathname: string): Array<{ label: string; href: string }> {
  const segments = pathname.split('/').filter(Boolean);
  const crumbs: Array<{ label: string; href: string }> = [];

  const labelMap: Record<string, string> = {
    'super-admin': 'Super Admin',
    enterprise: 'Enterprise',
    dashboard: 'Dashboard',
    enterprises: 'Enterprises',
    new: 'New',
    edit: 'Edit',
    entities: 'Entities',
    roles: 'Roles',
    admins: 'Admins',
  };

  let path = '';
  for (const seg of segments) {
    path += `/${seg}`;
    const label = labelMap[seg] ?? (seg.length === 36 ? 'Detail' : seg);
    crumbs.push({ label, href: path });
  }

  return crumbs;
}

function getInitials(name: string): string {
  return name
    .split(/[\s_]/)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('');
}

interface TopBarProps {
  className?: string;
}

export function TopBar({ className }: TopBarProps) {
  const pathname = usePathname();
  const crumbs = generateBreadcrumbs(pathname);
  const { session } = useAuth();

  const isSuperAdmin = session?.userType === 'super_admin';
  const avatarGradient = isSuperAdmin
    ? 'from-indigo-500 to-violet-600'
    : 'from-violet-500 to-purple-600';
  const dotColor = isSuperAdmin ? 'bg-indigo-500' : 'bg-violet-500';

  return (
    <header
      className={cn(
        'h-14 flex items-center justify-between px-6 shrink-0',
        'bg-white border-b border-slate-100',
        className,
      )}
    >
      {/* ── Breadcrumb ── */}
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1">
          <li>
            <Link
              href={isSuperAdmin ? '/super-admin/dashboard' : '/enterprise/dashboard'}
              className="flex items-center justify-center w-6 h-6 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
            >
              <Home className="h-3.5 w-3.5" />
            </Link>
          </li>
          {crumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.href}>
              <li className="flex items-center">
                <ChevronRight className="h-3 w-3 text-slate-300" />
              </li>
              <li>
                {idx === crumbs.length - 1 ? (
                  <span className="text-[13px] font-semibold text-slate-700 px-1">
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="text-[13px] text-slate-400 hover:text-slate-700 px-1 py-0.5 rounded-md hover:bg-slate-100 transition-all"
                  >
                    {crumb.label}
                  </Link>
                )}
              </li>
            </React.Fragment>
          ))}
        </ol>
      </nav>

      {/* ── Right: notification + user ── */}
      {session && (
        <div className="flex items-center gap-2.5">

          {/* Notification */}
          <button
            className="relative w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className={cn(
              'absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full',
              dotColor,
            )} />
          </button>

          {/* Divider */}
          <div className="w-px h-5 bg-slate-200" />

          {/* User */}
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                'w-8 h-8 rounded-xl flex items-center justify-center',
                'text-white text-[11px] font-extrabold bg-linear-to-br shrink-0',
                'shadow-sm',
                avatarGradient,
              )}
            >
              {getInitials(session.username)}
            </div>
            <div className="hidden sm:block leading-tight">
              <p className="text-[13px] font-semibold text-slate-800 max-w-28 truncate">
                {session.username}
              </p>
              <p className="text-[11px] text-slate-400">
                {isSuperAdmin ? 'Super Admin' : 'Enterprise Admin'}
              </p>
            </div>
          </div>

        </div>
      )}
    </header>
  );
}
