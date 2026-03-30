'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, Building2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { StepWizard } from '@/components/primitives/StepWizard';
import { EntityAvailabilitySelector } from '@/components/domain/EntityTree/EntityAvailabilitySelector';
import { PageHeader } from '@/components/shared/PageHeader';
import { useEnterpriseForm } from '@/hooks/useEnterpriseForm';
import { ENTITY_MASTER_LIST } from '@/lib/constants';

const STEPS = [
  { id: 'details', label: 'Details', description: 'Name & slug' },
  { id: 'admins', label: 'Admins', description: 'Admin accounts' },
  { id: 'entities', label: 'Entities', description: 'Available access' },
];

export default function NewEnterprisePage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(new Set<number>());

  const {
    state,
    setName,
    setSlug,
    addAdmin,
    removeAdmin,
    updateAdmin,
    setEntitySelection,
    handleSubmit,
  } = useEnterpriseForm();

  const nextStep = () => {
    setCompletedSteps((s) => new Set([...s, currentStep]));
    setCurrentStep((s) => Math.min(s + 1, 2));
  };

  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 0));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Create Enterprise"
        description="Set up a new enterprise with admin accounts and entity access"
      />

      <StepWizard
        steps={STEPS}
        currentStep={currentStep}
        completedSteps={completedSteps}
        onStepClick={(idx) => {
          if (completedSteps.has(idx) || idx < currentStep) setCurrentStep(idx);
        }}
      />

      <Card className="overflow-visible">
        <CardContent className="pt-6 pb-6 px-6">
          {/* Step 1: Enterprise details */}
          {currentStep === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-800 mb-1">Enterprise Details</h2>
                <p className="text-sm text-slate-500">Provide a name for this enterprise organization.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ent-name">
                  Enterprise name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="ent-name"
                  placeholder="e.g. Acme Corp, University of..."
                  value={state.name}
                  onChange={(e) => setName(e.target.value)}
                  className={state.nameError ? 'border-red-400' : ''}
                />
                {state.nameError && <p className="text-sm text-red-500">{state.nameError}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="ent-slug">Slug (auto-generated)</Label>
                <Input
                  id="ent-slug"
                  value={state.slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="font-mono text-sm"
                  placeholder="acme-corp"
                />
                <p className="text-xs text-slate-400">Used as a unique identifier. Only lowercase letters, numbers, and hyphens.</p>
              </div>
            </div>
          )}

          {/* Step 2: Admin accounts */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-800 mb-1">Admin Accounts</h2>
                <p className="text-sm text-slate-500">
                  Create one or more Enterprise Admin accounts. These users will manage roles and permissions.
                </p>
              </div>
              <div className="space-y-4">
                {state.admins.map((admin, idx) => (
                  <div
                    key={admin.id}
                    className="border rounded-lg p-4 space-y-3 relative"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-700">Admin {idx + 1}</p>
                      {state.admins.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeAdmin(admin.id)}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Username</Label>
                        <Input
                          placeholder="admin@company.com"
                          value={admin.username}
                          onChange={(e) => updateAdmin(admin.id, 'username', e.target.value)}
                          className={`text-sm h-8 ${admin.usernameError ? 'border-red-400' : ''}`}
                        />
                        {admin.usernameError && (
                          <p className="text-xs text-red-500">{admin.usernameError}</p>
                        )}
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Password</Label>
                        <Input
                          type="password"
                          placeholder="Min 6 characters"
                          value={admin.password}
                          onChange={(e) => updateAdmin(admin.id, 'password', e.target.value)}
                          className={`text-sm h-8 ${admin.passwordError ? 'border-red-400' : ''}`}
                        />
                        {admin.passwordError && (
                          <p className="text-xs text-red-500">{admin.passwordError}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addAdmin}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Another Admin
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Entity access */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-800 mb-1">Entity Access</h2>
                <p className="text-sm text-slate-500">
                  Select which entities and features this enterprise can use. Enterprise Admins will only see these when creating roles.
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-indigo-600 font-medium">
                    {state.selectedEntityIds.length} entities selected
                  </span>
                  <span className="text-xs text-slate-400">
                    ({Object.values(state.selectedFeatures).flat().length} features)
                  </span>
                </div>
              </div>
              <EntityAvailabilitySelector
                allEntities={ENTITY_MASTER_LIST}
                selectedEntityIds={state.selectedEntityIds}
                selectedFeatures={state.selectedFeatures}
                onChange={setEntitySelection}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 0 || state.isSubmitting}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>

        {currentStep < 2 ? (
          <Button
            onClick={nextStep}
            disabled={!state.name.trim() && currentStep === 0}
            className="gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={state.isSubmitting}
            className="gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            {state.isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Building2 className="h-4 w-4" />
                Create Enterprise
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
