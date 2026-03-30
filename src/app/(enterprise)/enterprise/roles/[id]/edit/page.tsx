'use client';

import React from 'react';
import { use } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { RoleBuilder } from '@/components/domain/RoleBuilder';
import { useCurrentEnterprise } from '@/hooks/useRoles';
import { useSelector } from '@/hooks/useSelector';
import { selectRoleById } from '@/lib/store/selectors';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function EditRolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const enterprise = useCurrentEnterprise();
  const role = useSelector(selectRoleById(enterprise?.id ?? '', id));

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

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit: ${role.name}`}
        description="Modify entities, permissions, and features for this role"
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href={`/enterprise/roles/${role.id}`} className="gap-2 flex items-center">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
        }
      />
      <RoleBuilder enterprise={enterprise} initialRole={role} />
    </div>
  );
}
