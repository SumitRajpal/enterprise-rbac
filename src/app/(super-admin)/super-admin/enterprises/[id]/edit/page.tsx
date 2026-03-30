'use client';

import React from 'react';
import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { useEnterprise } from '@/hooks/useEnterprises';
import { useEnterpriseForm } from '@/hooks/useEnterpriseForm';

export default function EditEnterprisePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const enterprise = useEnterprise(id);
  const { state, setName, setSlug, handleSubmit } = useEnterpriseForm(enterprise);

  if (!enterprise) {
    return <p className="text-slate-500">Enterprise not found</p>;
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <PageHeader
        title="Edit Enterprise"
        description={`Update details for ${enterprise.name}`}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href={`/super-admin/enterprises/${enterprise.id}`} className="gap-2 flex items-center">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6 pb-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Enterprise name</Label>
            <Input
              id="edit-name"
              value={state.name}
              onChange={(e) => setName(e.target.value)}
              className={state.nameError ? 'border-red-400' : ''}
            />
            {state.nameError && <p className="text-sm text-red-500">{state.nameError}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-slug">Slug</Label>
            <Input
              id="edit-slug"
              value={state.slug}
              onChange={(e) => setSlug(e.target.value)}
              className="font-mono text-sm"
            />
            <p className="text-xs text-slate-400">Note: changing the slug may break links.</p>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={state.isSubmitting}
            className="w-full bg-indigo-600 hover:bg-indigo-700 gap-2"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
