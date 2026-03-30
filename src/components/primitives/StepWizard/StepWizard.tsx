'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface WizardStep {
  id: string;
  label: string;
  description?: string;
}

interface StepWizardProps {
  steps: WizardStep[];
  currentStep: number;
  completedSteps: Set<number>;
  onStepClick?: (index: number) => void;
  className?: string;
}

export function StepWizard({
  steps,
  currentStep,
  completedSteps,
  onStepClick,
  className,
}: StepWizardProps) {
  return (
    <nav aria-label="Progress" className={cn('mb-8', className)}>
      <ol className="flex items-start gap-0">
        {steps.map((step, idx) => {
          const isCompleted = completedSteps.has(idx);
          const isCurrent = idx === currentStep;
          const isClickable = onStepClick && (isCompleted || idx <= currentStep);

          return (
            <li key={step.id} className="flex-1 relative">
              {/* Connector line */}
              {idx < steps.length - 1 && (
                <div
                  className={cn(
                    'absolute top-4 left-[calc(50%+20px)] right-0 h-0.5 -translate-y-1/2',
                    isCompleted ? 'bg-indigo-600' : 'bg-slate-200'
                  )}
                  style={{ left: 'calc(50% + 20px)', right: 'calc(-50% + 20px)' }}
                />
              )}

              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick(idx)}
                className={cn(
                  'flex flex-col items-center gap-2 w-full p-2 transition-all',
                  isClickable && 'cursor-pointer hover:opacity-80',
                  !isClickable && 'cursor-default'
                )}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {/* Circle */}
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all z-10 relative',
                    isCompleted && 'bg-indigo-600 border-indigo-600 text-white',
                    isCurrent && !isCompleted && 'bg-white border-indigo-600 text-indigo-600',
                    !isCurrent && !isCompleted && 'bg-white border-slate-300 text-slate-400'
                  )}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : <span>{idx + 1}</span>}
                </div>

                {/* Labels */}
                <div className="text-center">
                  <p
                    className={cn(
                      'text-xs font-semibold',
                      isCurrent ? 'text-indigo-600' : isCompleted ? 'text-slate-700' : 'text-slate-400'
                    )}
                  >
                    {step.label}
                  </p>
                  {step.description && (
                    <p className="text-xs text-slate-400 mt-0.5 hidden sm:block">
                      {step.description}
                    </p>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
