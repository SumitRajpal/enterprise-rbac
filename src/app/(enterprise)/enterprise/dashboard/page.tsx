'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Layers, Plus, ArrowRight, Sparkles, Activity } from 'lucide-react';
import { StatsCard } from '@/components/primitives/StatsCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { useCurrentEnterprise, useCurrentEnterpriseRoles } from '@/hooks/useRoles';
import { countTotalPermissions } from '@/lib/permission-cascade';

export default function EnterpriseDashboard() {
  const enterprise = useCurrentEnterprise();
  const roles = useCurrentEnterpriseRoles();

  if (!enterprise) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="flex items-center gap-2.5 text-slate-400">
          <span className="w-4 h-4 border-2 border-slate-200 border-t-violet-500 rounded-full animate-spin" />
          <span className="text-sm font-medium">Loading…</span>
        </div>
      </div>
    );
  }

  const recentRoles = roles.slice(-4).reverse();
  const totalFeatures = Object.values(enterprise.availableFeatures).flat().length;

  return (
    <div className="space-y-7 max-w-5xl mx-auto">

      {/* ── Page header ── */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest mb-1">Overview</p>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{enterprise.name}</h1>
          <p className="text-sm text-slate-400 mt-0.5 font-medium">Manage roles and permissions for your enterprise</p>
        </div>
        <Button
          asChild
          className="rounded-xl gap-2 bg-linear-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-md shadow-violet-500/20 font-semibold text-[13px] h-9 px-4"
        >
          <Link href="/enterprise/roles/new">
            <Plus className="h-3.5 w-3.5" />
            New Role
          </Link>
        </Button>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard
          title="Active Roles"
          value={roles.length}
          subtitle="Configured in this enterprise"
          icon={<Shield className="h-5 w-5 text-violet-600" />}
          accentColor="bg-violet-50"
        />
        <StatsCard
          title="Available Entities"
          value={enterprise.availableEntities.length}
          subtitle="Entities assignable to roles"
          icon={<Layers className="h-5 w-5 text-indigo-600" />}
          accentColor="bg-indigo-50"
        />
        <StatsCard
          title="Feature Capabilities"
          value={totalFeatures}
          subtitle="Available feature slots"
          icon={<Sparkles className="h-5 w-5 text-purple-600" />}
          accentColor="bg-purple-50"
        />
      </div>

      {/* ── Recent Roles ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center">
              <Activity className="h-3.5 w-3.5 text-violet-500" />
            </div>
            <h2 className="text-[13px] font-bold text-slate-700">Recent Roles</h2>
          </div>
          <Link
            href="/enterprise/roles"
            className="flex items-center gap-1 text-[12px] font-semibold text-violet-600 hover:text-violet-700 transition-colors"
          >
            View all
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {recentRoles.length === 0 ? (
          <EmptyState
            icon={<Shield className="h-6 w-6" />}
            title="No roles yet"
            description="Create your first role to define permissions for your users."
            action={{ label: 'Create Role', onClick: () => {} }}
            className="py-10"
          />
        ) : (
          <div className="divide-y divide-slate-50">
            {recentRoles.map((role) => {
              const entityCount = Object.keys(role.permissions).length;
              const totalPerms = countTotalPermissions(role.permissions);
              return (
                <Link
                  key={role.id}
                  href={`/enterprise/roles/${role.id}`}
                  className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50/60 transition-colors group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-linear-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm shrink-0">
                      <Shield className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-[13px] font-semibold text-slate-800 group-hover:text-violet-700 transition-colors leading-snug">
                          {role.name}
                        </p>
                        {role.stale && (
                          <Badge variant="destructive" className="text-[10px] rounded-lg px-1.5 py-0">Stale</Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {entityCount} {entityCount === 1 ? 'entity' : 'entities'} &middot; {totalPerms} permissions
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-violet-500 transition-colors" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
