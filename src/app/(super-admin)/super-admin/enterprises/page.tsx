'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Building2, Pencil, Trash2, Users, Shield, Layers, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DataTable } from '@/components/primitives/DataTable';
import { useEnterprises } from '@/hooks/useEnterprises';
import { useDispatch } from '@/hooks/useSelector';
import { actions } from '@/lib/store/actions';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import type { Enterprise } from '@/lib/types';

export default function EnterprisesPage() {
  const enterprises = useEnterprises();
  const dispatch = useDispatch();
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<Enterprise | null>(null);

  const handleDelete = () => {
    if (!deleteTarget) return;
    dispatch(actions.deleteEnterprise(deleteTarget.id));
    toast.success(`Enterprise "${deleteTarget.name}" deleted`);
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'name',
      label: 'Enterprise',
      render: (row: Enterprise) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <Building2 className="h-4 w-4 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-800">{row.name}</p>
            <p className="text-xs text-slate-400 font-mono">{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'admins',
      label: 'Admins',
      render: (row: Enterprise) => (
        <div className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-sm text-slate-600">{row.enterpriseAdmins.length}</span>
        </div>
      ),
    },
    {
      key: 'entities',
      label: 'Entities',
      render: (row: Enterprise) => (
        <div className="flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-sm text-slate-600">{row.availableEntities.length}</span>
        </div>
      ),
    },
    {
      key: 'roles',
      label: 'Roles',
      render: (row: Enterprise) => (
        <div className="flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-sm text-slate-600">{row.roles.length}</span>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row: Enterprise) => (
        <span className="text-sm text-slate-500">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (row: Enterprise) => (
        <div className="flex items-center gap-1 justify-end">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="h-8 w-8 p-0 text-slate-500 hover:text-indigo-600"
          >
            <Link href={`/super-admin/enterprises/${row.id}`}>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-slate-500 hover:text-indigo-600"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/super-admin/enterprises/${row.id}/edit`);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(row);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enterprises"
        description={`${enterprises.length} enterprise${enterprises.length !== 1 ? 's' : ''} configured`}
        actions={
          <Button asChild className="bg-indigo-600 hover:bg-indigo-700">
            <Link href="/super-admin/enterprises/new" className="gap-2 flex items-center">
              <Plus className="h-4 w-4" />
              New Enterprise
            </Link>
          </Button>
        }
      />

      {enterprises.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-8 w-8" />}
          title="No enterprises yet"
          description="Create your first enterprise to start managing permissions"
          action={{
            label: 'Create Enterprise',
            onClick: () => router.push('/super-admin/enterprises/new'),
          }}
        />
      ) : (
        <DataTable
          columns={columns}
          rows={enterprises}
          onRowClick={(row) => router.push(`/super-admin/enterprises/${row.id}`)}
          searchable
          searchKeys={['name', 'slug']}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Enterprise"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This will remove all associated roles and admin accounts.`}
        confirmLabel="Delete Enterprise"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </div>
  );
}
