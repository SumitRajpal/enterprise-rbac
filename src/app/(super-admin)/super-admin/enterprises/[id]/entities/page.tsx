'use client';

import React, { useState } from 'react';
import { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EntityAvailabilitySelector } from '@/components/domain/EntityTree/EntityAvailabilitySelector';
import { useEnterprise } from '@/hooks/useEnterprises';
import { useDispatch } from '@/hooks/useSelector';
import { actions } from '@/lib/store/actions';
import { ENTITY_MASTER_LIST, ENTITY_MAP } from '@/lib/constants';
import { toast } from 'sonner';

export default function EnterpriseEntitiesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const enterprise = useEnterprise(id);
  const dispatch = useDispatch();
  const router = useRouter();

  const [selectedEntityIds, setSelectedEntityIds] = useState<string[]>(
    enterprise?.availableEntities ?? []
  );
  const [selectedFeatures, setSelectedFeatures] = useState<Record<string, string[]>>(
    enterprise?.availableFeatures ?? {}
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [removedEntityNames, setRemovedEntityNames] = useState<string[]>([]);

  if (!enterprise) {
    return <p className="text-slate-500">Enterprise not found</p>;
  }

  const handleSelectionChange = (entityIds: string[], features: Record<string, string[]>) => {
    setSelectedEntityIds(entityIds);
    setSelectedFeatures(features);
  };

  const handleSave = () => {
    // Check if any roles use entities that are being removed
    const removed = enterprise.availableEntities.filter((id) => !selectedEntityIds.includes(id));
    const affectedRoles = enterprise.roles.filter((role) =>
      Object.keys(role.permissions).some((entityId) => removed.includes(entityId))
    );

    if (affectedRoles.length > 0 || removed.length > 0) {
      setRemovedEntityNames(
        removed.map((eid) => ENTITY_MAP[eid]?.label ?? eid)
      );
      setConfirmOpen(true);
      return;
    }

    doSave();
  };

  const doSave = () => {
    dispatch(actions.updateEnterpriseEntities(enterprise.id, selectedEntityIds, selectedFeatures));
    toast.success('Entity configuration saved');
    router.push(`/super-admin/enterprises/${enterprise.id}`);
  };

  const affectedRoleNames = enterprise.roles
    .filter((role) =>
      Object.keys(role.permissions).some(
        (entityId) => !selectedEntityIds.includes(entityId)
      )
    )
    .map((r) => r.name);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Manage Entity Access"
        description={`Configure which entities and features are available to ${enterprise.name}`}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href={`/super-admin/enterprises/${enterprise.id}`} className="gap-2 flex items-center">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
        }
      />

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Select which entities and features enterprise admins can assign to roles.
        </p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">
            {selectedEntityIds.length} entities · {Object.values(selectedFeatures).flat().length} features
          </span>
        </div>
      </div>

      <Card className="overflow-visible">
        <CardContent className="pt-6 pb-6">
          <EntityAvailabilitySelector
            allEntities={ENTITY_MASTER_LIST}
            selectedEntityIds={selectedEntityIds}
            selectedFeatures={selectedFeatures}
            onChange={handleSelectionChange}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          className="gap-2 bg-indigo-600 hover:bg-indigo-700"
        >
          <Save className="h-4 w-4" />
          Save Changes
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm Entity Changes"
        description="Removing entities will prune permissions from existing roles that use them. This cannot be undone."
        confirmLabel="Save & Prune"
        onConfirm={doSave}
        variant="destructive"
        details={[
          ...removedEntityNames.map((n) => `Entity removed: ${n}`),
          ...affectedRoleNames.map((n) => `Role affected: ${n}`),
        ]}
      />
    </div>
  );
}
