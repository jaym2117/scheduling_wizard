"use client";

import { useState } from "react";

import { previewLeadTimeWeeks } from "@/lib/calculation";
import { useWizardState } from "@/hooks/useWizardState";
import type { SchedulingConfig } from "@/types/config";
import { PROJECT_TYPE_LABELS } from "@/types/project";

import { MaterialsStep } from "./MaterialsStep";
import {
  ProjectDetailsStep,
  isProjectDetailsValid,
} from "./ProjectDetailsStep";
import { StepIndicator } from "./StepIndicator";
import { SummaryBar } from "./SummaryBar";
import { TimelineStep } from "./TimelineStep";

interface WizardShellProps {
  config: SchedulingConfig;
}

export function WizardShell({ config }: WizardShellProps) {
  const wizard = useWizardState();
  const [attemptedAdvance, setAttemptedAdvance] = useState(false);

  const currentStepValid =
    wizard.step.id === "project-details"
      ? isProjectDetailsValid(wizard.data)
      : true;

  function handleNext() {
    if (currentStepValid) {
      setAttemptedAdvance(false);
      wizard.goNext();
    } else {
      setAttemptedAdvance(true);
    }
  }

  function handleBack() {
    setAttemptedAdvance(false);
    wizard.goBack();
  }

  const estimateWeeks = previewLeadTimeWeeks(config, {
    projectType: wizard.data.projectType || undefined,
    specialMaterials: wizard.data.specialMaterials,
    bufferWeeks: wizard.data.bufferWeeks,
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-8">
      <div className="rounded-xl border border-border bg-surface px-6 py-5">
        <StepIndicator steps={wizard.steps} currentIndex={wizard.stepIndex} />
      </div>

      {wizard.step.id === "project-details" ? (
        <ProjectDetailsStep
          data={wizard.data}
          setField={wizard.setField}
          showErrors={attemptedAdvance}
          config={config}
        />
      ) : wizard.step.id === "materials" ? (
        <MaterialsStep
          data={wizard.data}
          setField={wizard.setField}
          config={config}
        />
      ) : wizard.step.id === "timeline" ? (
        <TimelineStep
          data={wizard.data}
          setField={wizard.setField}
          config={config}
        />
      ) : (
        <section className="rounded-xl border border-border bg-surface p-8 text-center">
          <h2 className="text-xl font-semibold text-foreground">
            {wizard.step.title}
          </h2>
          <p className="mt-2 text-sm text-muted">
            This step is coming soon.
          </p>
        </section>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleBack}
          disabled={!wizard.canGoBack}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={wizard.isLastStep}
          className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next →
        </button>
      </div>

      <SummaryBar
        projectName={wizard.data.name}
        projectTypeLabel={
          wizard.data.projectType
            ? PROJECT_TYPE_LABELS[wizard.data.projectType]
            : null
        }
        materialsCount={wizard.data.specialMaterials.length}
        estimateWeeks={estimateWeeks}
      />
    </div>
  );
}