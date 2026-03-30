'use client';

import React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { RoleBuilder } from '@/components/domain/RoleBuilder';
import { useCurrentEnterprise } from '@/hooks/useRoles';

export default function NewRolePage() {
  const enterprise = useCurrentEnterprise();

  if (!enterprise) {
    return <p className="text-slate-500">Loading enterprise data...</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Role"
        description="Define entities, permissions, and features for this role"
      />
      <RoleBuilder enterprise={enterprise} />
    </div>
  );
}
