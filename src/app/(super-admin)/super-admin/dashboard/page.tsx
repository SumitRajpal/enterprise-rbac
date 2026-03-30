'use client';

import React from 'react';
import Link from 'next/link';
import { Building2, Users, Shield, Plus, ArrowRight, Activity } from 'lucide-react';
import { StatsCard } from '@/components/primitives/StatsCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { useEnterprises, useEnterpriseStats } from '@/hooks/useEnterprises';
import { formatDate } from '@/lib/utils';

export default function SuperAdminDashboard() {
  const enterprises = useEnterprises();
  const { enterpriseCount, adminCount, roleCount } = useEnterpriseStats();
  const recent = enterprises.slice(-5).reverse();

  return (
    <div className="space-y-7 max-w-5xl mx-auto">

      {/* ── Page header ── */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold text-indigo-500 uppercase tracking-widest mb-1">Overview</p>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-0.5 font-medium">Manage all enterprises and configurations</p>
        </div>
        <Button
          asChild
          className="rounded-xl gap-2 bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-md shadow-indigo-500/20 font-semibold text-[13px] h-9 px-4"
        >
          <Link href="/super-admin/enterprises/new">
            <Plus className="h-3.5 w-3.5" />
            New Enterprise
          </Link>
        </Button>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard
          title="Total Enterprises"
          value={enterpriseCount}
          subtitle="Active organizations"
          icon={<Building2 className="h-5 w-5 text-indigo-600" />}
          accentColor="bg-indigo-50"
        />
        <StatsCard
          title="Enterprise Admins"
          value={adminCount}
          subtitle="Across all enterprises"
          icon={<Users className="h-5 w-5 text-violet-600" />}
          accentColor="bg-violet-50"
        />
        <StatsCard
          title="Total Roles"
          value={roleCount}
          subtitle="Configured permissions"
          icon={<Shield className="h-5 w-5 text-purple-600" />}
          accentColor="bg-purple-50"
        />
      </div>

      {/* ── Recent Enterprises ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center">
              <Activity className="h-3.5 w-3.5 text-indigo-500" />
            </div>
            <h2 className="text-[13px] font-bold text-slate-700">Recent Enterprises</h2>
          </div>
          <Link
            href="/super-admin/enterprises"
            className="flex items-center gap-1 text-[12px] font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            View all
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            icon={<Building2 className="h-6 w-6" />}
            title="No enterprises yet"
            description="Create your first enterprise to get started."
            action={{ label: 'Create Enterprise', onClick: () => {} }}
            className="py-10"
          />
        ) : (
          <div className="divide-y divide-slate-50">
            {recent.map((enterprise) => (
              <Link
                key={enterprise.id}
                href={`/super-admin/enterprises/${enterprise.id}`}
                className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50/60 transition-colors group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-sm shrink-0">
                    <Building2 className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors leading-snug">
                      {enterprise.name}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">{enterprise.slug}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="hidden sm:flex gap-1.5">
                    <Badge className="text-[11px] rounded-lg px-2 py-0.5 bg-indigo-50 text-indigo-700 border-0 font-semibold">
                      {enterprise.enterpriseAdmins.length} admin{enterprise.enterpriseAdmins.length !== 1 ? 's' : ''}
                    </Badge>
                    <Badge className="text-[11px] rounded-lg px-2 py-0.5 bg-violet-50 text-violet-700 border-0 font-semibold">
                      {enterprise.roles.length} role{enterprise.roles.length !== 1 ? 's' : ''}
                    </Badge>
                  </div>
                  <span className="hidden md:block text-[11px] text-slate-300 min-w-20 text-right">
                    {formatDate(enterprise.createdAt)}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
