'use client';

import React from 'react';
import { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2, ArrowLeft, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { PermissionMatrix } from '@/components/domain/PermissionMatrix';
import { useCurrentEnterprise } from '@/hooks/useRoles';
import { useSelector } from '@/hooks/useSelector';
import { selectRoleById } from '@/lib/store/selectors';
import { useDispatch } from '@/hooks/useSelector';
import { actions } from '@/lib/store/actions';
import { ENTITY_MAP, FEATURE_LABELS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
export default function RoleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const enterprise = useCurrentEnterprise();
  const role = useSelector(selectRoleById(enterprise?.id ?? '', id));
  const dispatch = useDispatch();
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  if (!enterprise || !role) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-slate-500">Role not found</p>
        <Button variant="link" asChild>
          <Link href="/enterprise/roles">Back to roles</Link>
        </Button>
      </div>
    );
  }

  const handleDelete = () => {
    dispatch(actions.deleteRole(enterprise.id, role.id));
    toast.success(`Role "${role.name}" deleted`);
    router.push('/enterprise/roles');
  };

  const permissionRows = Object.entries(role.permissions).map(([entityId, perm]) => ({
    entityId,
    entityLabel: ENTITY_MAP[entityId]?.label ?? entityId,
    permission: perm,
  }));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title={role.name}
        description={`Created ${formatDate(role.createdAt)} · ${Object.keys(role.permissions).length} entities`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/enterprise/roles" className="gap-2 flex items-center">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/enterprise/roles/${role.id}/edit`} className="gap-2 flex items-center">
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteOpen(true)}
              className="gap-2 text-red-600 hover:text-red-700 border-red-200"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        }
      />

      {role.stale && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-700">
          This role references entities or features that are no longer available in this enterprise. Edit the role to fix it.
        </div>
      )}

      {/* Permissions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <PermissionMatrix rows={permissionRows} onChange={() => {}} readOnly maxHeight="400px" />
        </CardContent>
      </Card>

      {/* Features */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Features</CardTitle>
        </CardHeader>
        <CardContent>
          {Object.entries(role.features).length === 0 ? (
            <p className="text-sm text-slate-400">No features configured for this role.</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(role.features).map(([entityId, featureMap]) => {
                const entity = ENTITY_MAP[entityId];
                const enabledFeatures = Object.entries(featureMap).filter(([, f]) => f.enabled);
                if (enabledFeatures.length === 0) return null;

                return (
                  <div key={entityId} className="border rounded-lg p-4">
                    <p className="text-sm font-semibold text-slate-700 mb-3">
                      {entity?.label ?? entityId}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {enabledFeatures.map(([fId, feature]) => (
                        <div key={fId} className="flex items-center justify-between bg-slate-50 rounded-md px-3 py-2">
                          <div>
                            <p className="text-xs font-medium text-slate-700">
                              {FEATURE_LABELS[fId] ?? fId}
                            </p>
                            {feature.value && (
                              <p className="text-xs text-slate-400 font-mono mt-0.5 truncate max-w-[120px]">
                                {feature.value}
                              </p>
                            )}
                          </div>
                          <Badge variant="secondary" className="text-xs ml-2 flex-shrink-0">
                            Enabled
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Role"
        description={`Are you sure you want to delete "${role.name}"?`}
        confirmLabel="Delete Role"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </div>
  );
}
