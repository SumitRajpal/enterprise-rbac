'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StepWizard } from '@/components/primitives/StepWizard';
import { RoleBuilderStep1 } from './RoleBuilderStep1';
import { RoleBuilderStep2 } from './RoleBuilderStep2';
import { RoleBuilderStep3 } from './RoleBuilderStep3';
import { useRoleBuilderForm } from '@/hooks/useRoleBuilderForm';
import type { Enterprise, Role } from '@/lib/types';
import { getEntityDefinitions } from '@/lib/entity-utils';
import { ChevronLeft, ChevronRight, Save } from 'lucide-react';

const WIZARD_STEPS = [
  { id: 'entities', label: 'Entities', description: 'Select entities' },
  { id: 'permissions', label: 'Permissions', description: 'Set CRUD access' },
  { id: 'features', label: 'Features', description: 'Assign features' },
];

interface RoleBuilderProps {
  enterprise: Enterprise;
  initialRole?: Role;
}

export function RoleBuilder({ enterprise, initialRole }: RoleBuilderProps) {
  const {
    state,
    setRoleName,
    setSelectedEntities,
    setPermission,
    setFeatureAssignments,
    nextStep,
    prevStep,
    goToStep,
    handleSubmit,
  } = useRoleBuilderForm(enterprise, initialRole);

  const availableEntities = getEntityDefinitions(enterprise.availableEntities);

  const renderStep = () => {
    switch (state.currentStep) {
      case 0:
        return (
          <RoleBuilderStep1
            roleName={state.roleName}
            onRoleNameChange={setRoleName}
            availableEntities={availableEntities}
            selectedEntityIds={state.selectedEntityIds}
            onSelectedEntitiesChange={setSelectedEntities}
            stepError={state.stepError}
          />
        );
      case 1:
        return (
          <RoleBuilderStep2
            selectedEntityIds={state.selectedEntityIds}
            permissions={state.permissions}
            onPermissionChange={setPermission}
            stepError={state.stepError}
          />
        );
      case 2:
        return (
          <RoleBuilderStep3
            enterprise={enterprise}
            selectedEntityIds={state.selectedEntityIds}
            permissions={state.permissions}
            featureAssignments={state.featureAssignments}
            onFeatureAssignmentsChange={setFeatureAssignments}
          />
        );
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <StepWizard
        steps={WIZARD_STEPS}
        currentStep={state.currentStep}
        completedSteps={state.completedSteps}
        onStepClick={(idx) => {
          if (state.completedSteps.has(idx) || idx < state.currentStep) {
            goToStep(idx as 0 | 1 | 2);
          }
        }}
      />

      <Card className="overflow-visible">
        <CardContent className="pt-6 pb-6 px-6">
          {renderStep()}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={state.currentStep === 0 || state.isSubmitting}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>

        {state.currentStep < 2 ? (
          <Button
            onClick={nextStep}
            disabled={state.isSubmitting}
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
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {state.mode === 'create' ? 'Create Role' : 'Update Role'}
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
