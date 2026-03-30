'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Shield, Pencil, Trash2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DataTable } from '@/components/primitives/DataTable';
import { useCurrentEnterprise, useCurrentEnterpriseRoles } from '@/hooks/useRoles';
import { useDispatch } from '@/hooks/useSelector';
import { actions } from '@/lib/store/actions';
import { formatDate, formatLabel } from '@/lib/utils';
import { countTotalPermissions, permissionSummary } from '@/lib/permission-cascade';
import { ENTITY_MAP } from '@/lib/constants';
import { toast } from 'sonner';
import type { Role } from '@/lib/types';

export default function RolesPage() {
  const enterprise = useCurrentEnterprise();
  const roles = useCurrentEnterpriseRoles();
  const dispatch = useDispatch();
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);

  if (!enterprise) return <p className="text-slate-500">Loading...</p>;

  const handleDelete = () => {
    if (!deleteTarget) return;
    dispatch(actions.deleteRole(enterprise.id, deleteTarget.id));
    toast.success(`Role "${deleteTarget.name}" deleted`);
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'name',
      label: 'Role',
      render: (row: Role) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
            <Shield className="h-4 w-4 text-violet-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-slate-800">{row.name}</p>
              {row.stale && <Badge variant="destructive" className="text-xs">Stale</Badge>}
            </div>
            <p className="text-xs text-slate-400">
              {Object.keys(row.permissions).length} entities · {countTotalPermissions(row.permissions)} permissions
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'entities',
      label: 'Entities',
      render: (row: Role) => (
        <div className="flex flex-wrap gap-1">
          {Object.keys(row.permissions).slice(0, 3).map((id) => (
            <Badge key={id} variant="secondary" className="text-xs">
              {ENTITY_MAP[id]?.label ?? id}
            </Badge>
          ))}
          {Object.keys(row.permissions).length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{Object.keys(row.permissions).length - 3}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row: Role) => (
        <span className="text-sm text-slate-500">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (row: Role) => (
        <div className="flex items-center gap-1 justify-end">
          <Button variant="ghost" size="sm" asChild className="h-8 w-8 p-0 text-slate-500 hover:text-violet-600">
            <Link href={`/enterprise/roles/${row.id}`}>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-slate-500 hover:text-violet-600"
            onClick={(e) => { e.stopPropagation(); router.push(`/enterprise/roles/${row.id}/edit`); }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
            onClick={(e) => { e.stopPropagation(); setDeleteTarget(row); }}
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
        title="Roles"
        description={`${roles.length} role${roles.length !== 1 ? 's' : ''} in ${enterprise.name}`}
        actions={
          <Button asChild className="bg-violet-600 hover:bg-violet-700">
            <Link href="/enterprise/roles/new" className="gap-2 flex items-center">
              <Plus className="h-4 w-4" />
              New Role
            </Link>
          </Button>
        }
      />

      {roles.length === 0 ? (
        <EmptyState
          icon={<Shield className="h-8 w-8" />}
          title="No roles yet"
          description="Create your first role to define permissions for your users"
          action={{ label: 'Create Role', onClick: () => router.push('/enterprise/roles/new') }}
        />
      ) : (
        <DataTable
          columns={columns}
          rows={roles}
          onRowClick={(row) => router.push(`/enterprise/roles/${row.id}`)}
          searchable
          searchKeys={['name']}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Role"
        description={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete Role"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </div>
  );
}
