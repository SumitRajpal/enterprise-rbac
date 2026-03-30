'use client';

import React, { useState } from 'react';
import { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2, Pencil, Trash2, Users, Shield, Layers, Calendar,
  ArrowLeft, UserPlus, Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { PermissionMatrix } from '@/components/domain/PermissionMatrix';
import { useEnterprise } from '@/hooks/useEnterprises';
import { useDispatch } from '@/hooks/useSelector';
import { actions } from '@/lib/store/actions';
import { formatDate } from '@/lib/utils';
import { ENTITY_MAP, FEATURE_LABELS } from '@/lib/constants';
import { toast } from 'sonner';
import { defaultPermission } from '@/lib/permission-cascade';

export default function EnterpriseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const enterprise = useEnterprise(id);
  const dispatch = useDispatch();
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteAdminId, setDeleteAdminId] = useState<string | null>(null);

  if (!enterprise) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-slate-500">Enterprise not found</p>
        <Button variant="link" asChild className="mt-2">
          <Link href="/super-admin/enterprises">Back to enterprises</Link>
        </Button>
      </div>
    );
  }

  const handleDeleteEnterprise = () => {
    dispatch(actions.deleteEnterprise(enterprise.id));
    toast.success(`Enterprise "${enterprise.name}" deleted`);
    router.push('/super-admin/enterprises');
  };

  const handleRemoveAdmin = () => {
    if (!deleteAdminId) return;
    dispatch(actions.removeEnterpriseAdmin(enterprise.id, deleteAdminId));
    toast.success('Admin removed');
    setDeleteAdminId(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={enterprise.name}
        description={`/${enterprise.slug} · Created ${formatDate(enterprise.createdAt)}`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/super-admin/enterprises/${enterprise.id}/entities`} className="gap-2 flex items-center">
                <Layers className="h-4 w-4" />
                Manage Entities
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/super-admin/enterprises/${enterprise.id}/edit`} className="gap-2 flex items-center">
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteOpen(true)}
              className="gap-2 text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        }
      />

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">
              <Users className="h-4 w-4 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Admins</p>
              <p className="text-xl font-bold text-slate-800">{enterprise.enterpriseAdmins.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-violet-50 flex items-center justify-center">
              <Shield className="h-4 w-4 text-violet-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Roles</p>
              <p className="text-xl font-bold text-slate-800">{enterprise.roles.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
              <Layers className="h-4 w-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Entities</p>
              <p className="text-xl font-bold text-slate-800">{enterprise.availableEntities.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabbed detail */}
      <Tabs defaultValue="admins">
        <TabsList>
          <TabsTrigger value="admins">Admins ({enterprise.enterpriseAdmins.length})</TabsTrigger>
          <TabsTrigger value="entities">Entities ({enterprise.availableEntities.length})</TabsTrigger>
          <TabsTrigger value="roles">Roles ({enterprise.roles.length})</TabsTrigger>
        </TabsList>

        {/* Admins tab */}
        <TabsContent value="admins" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-semibold">Enterprise Admins</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/super-admin/enterprises/${enterprise.id}/admins`} className="gap-2 flex items-center">
                  <UserPlus className="h-4 w-4" />
                  Manage Admins
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {enterprise.enterpriseAdmins.length === 0 ? (
                <EmptyState icon={<Users className="h-6 w-6" />} title="No admins" description="Add an admin to allow enterprise management" className="py-6" />
              ) : (
                <div className="space-y-2">
                  {enterprise.enterpriseAdmins.map((admin) => (
                    <div key={admin.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-semibold text-slate-600">
                          {admin.username[0]?.toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-slate-700">{admin.username}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteAdminId(admin.id)}
                        className="h-7 text-slate-400 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Entities tab */}
        <TabsContent value="entities" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-semibold">Available Entities & Features</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/super-admin/enterprises/${enterprise.id}/entities`} className="gap-2 flex items-center">
                  <Pencil className="h-4 w-4" />
                  Edit Entities
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {enterprise.availableEntities.length === 0 ? (
                <EmptyState icon={<Layers className="h-6 w-6" />} title="No entities configured" description="Add entities to allow role creation" className="py-6" />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {enterprise.availableEntities.map((entityId) => {
                    const entity = ENTITY_MAP[entityId];
                    const features = enterprise.availableFeatures[entityId] ?? [];
                    return (
                      <div key={entityId} className="border rounded-lg p-3">
                        <p className="text-sm font-semibold text-slate-700 mb-2">
                          {entity?.label ?? entityId}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {features.length === 0 ? (
                            <span className="text-xs text-slate-400">No features</span>
                          ) : (
                            features.map((fId) => (
                              <Badge key={fId} variant="secondary" className="text-xs">
                                {FEATURE_LABELS[fId] ?? fId}
                              </Badge>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Roles tab */}
        <TabsContent value="roles" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Configured Roles</CardTitle>
              <p className="text-xs text-slate-400">Roles are managed by Enterprise Admins. Shown here for review.</p>
            </CardHeader>
            <CardContent>
              {enterprise.roles.length === 0 ? (
                <EmptyState icon={<Shield className="h-6 w-6" />} title="No roles yet" description="Enterprise Admins will create roles for their users" className="py-6" />
              ) : (
                <div className="space-y-3">
                  {enterprise.roles.map((role) => (
                    <div key={role.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-semibold text-slate-800">{role.name}</p>
                        <div className="flex gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {Object.keys(role.permissions).length} entities
                          </Badge>
                          {role.stale && (
                            <Badge variant="destructive" className="text-xs">Stale</Badge>
                          )}
                        </div>
                      </div>
                      <PermissionMatrix
                        rows={Object.entries(role.permissions).map(([entityId, perm]) => ({
                          entityId,
                          entityLabel: ENTITY_MAP[entityId]?.label ?? entityId,
                          permission: perm,
                        }))}
                        onChange={() => {}}
                        readOnly
                        maxHeight="200px"
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Enterprise"
        description={`Are you sure you want to delete "${enterprise.name}"? This removes all associated roles and admins.`}
        confirmLabel="Delete Enterprise"
        onConfirm={handleDeleteEnterprise}
        variant="destructive"
      />

      <ConfirmDialog
        open={Boolean(deleteAdminId)}
        onOpenChange={(open) => !open && setDeleteAdminId(null)}
        title="Remove Admin"
        description="Remove this admin account? They will no longer be able to access this enterprise."
        confirmLabel="Remove Admin"
        onConfirm={handleRemoveAdmin}
        variant="destructive"
      />
    </div>
  );
}
