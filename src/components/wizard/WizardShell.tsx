"use client";

import { useRef, useState } from "react";

import {
  calculateInstallDate,
  previewLeadTimeWeeks,
  type InstallDateResult,
} from "@/lib/calculation";
import { useWizardState } from "@/hooks/useWizardState";
import type { SchedulingConfig } from "@/types/config";
import { PROJECT_TYPE_LABELS } from "@/types/project";

import { MaterialsStep } from "./MaterialsStep";
import {
  ProjectDetailsStep,
  isProjectDetailsValid,
} from "./ProjectDetailsStep";
import { ResultsStep } from "./ResultsStep";
import { StepIndicator } from "./StepIndicator";
import { SummaryBar } from "./SummaryBar";
import { TimelineStep } from "./TimelineStep";

interface WizardShellProps {
  config: SchedulingConfig;
}

function buildResult(
  config: SchedulingConfig,
  data: ReturnType<typeof useWizardState>["data"],
): InstallDateResult | null {
  if (!data.projectType || !data.contractSignDate) return null;
  const contractSignDate = new Date(data.contractSignDate);
  if (Number.isNaN(contractSignDate.getTime())) return null;
  return calculateInstallDate(config, {
    projectType: data.projectType,
    contractSignDate,
    specialMaterials: data.specialMaterials,
    bufferWeeks: data.bufferWeeks,
    size: data.size,
    rushJob: data.rushJob,
  });
}

function buildSummaryText(
  data: ReturnType<typeof useWizardState>["data"],
  result: InstallDateResult,
): string {
  const lines = [
    `Project: ${data.name.trim() || "Untitled project"}`,
    `Type: ${PROJECT_TYPE_LABELS[data.projectType as keyof typeof PROJECT_TYPE_LABELS]}`,
    `Contract Sign: ${result.contractSignDate.toLocaleDateString("en-US")}`,
    `Handoff (Job Won): ${result.handoffDate.toLocaleDateString("en-US")}`,
    `Estimated Install: ${result.installDate.toLocaleDateString("en-US")}`,
    "",
    `Base lead time: ${result.baseWeeks} weeks`,
    `Material modifiers: +${result.materialWeeks} weeks`,
    `Pre-Job Won buffer: +${result.bufferWeeks} weeks`,
    `Total lead time: ${result.totalWeeks} weeks`,
  ];
  if (result.approvalReasons.length > 0) {
    lines.push("", "Approval required:");
    for (const reason of result.approvalReasons) {
      lines.push(`- ${reason}`);
    }
  }
  return lines.join("\n");
}

async function exportResultToPdf(
  node: HTMLElement,
  fileName: string,
): Promise<void> {
  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import("html2canvas-pro"),
    import("jspdf"),
  ]);
  const canvas = await html2canvas(node, {
    backgroundColor: "#ffffff",
    scale: 2,
  });
  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 36;
  const usableWidth = pageWidth - margin * 2;
  const imgHeight = (canvas.height * usableWidth) / canvas.width;
  if (imgHeight <= pageHeight - margin * 2) {
    pdf.addImage(imgData, "PNG", margin, margin, usableWidth, imgHeight);
  } else {
    // Paginate by slicing the image vertically across pages.
    let position = 0;
    const pageImgHeight = pageHeight - margin * 2;
    const sliceHeightPx =
      (pageImgHeight * canvas.width) / usableWidth;
    while (position < canvas.height) {
      const sliceCanvas = document.createElement("canvas");
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = Math.min(sliceHeightPx, canvas.height - position);
      const ctx = sliceCanvas.getContext("2d");
      if (!ctx) break;
      ctx.drawImage(
        canvas,
        0,
        position,
        canvas.width,
        sliceCanvas.height,
        0,
        0,
        canvas.width,
        sliceCanvas.height,
      );
      const sliceData = sliceCanvas.toDataURL("image/png");
      const sliceImgHeight =
        (sliceCanvas.height * usableWidth) / sliceCanvas.width;
      if (position > 0) pdf.addPage();
      pdf.addImage(sliceData, "PNG", margin, margin, usableWidth, sliceImgHeight);
      position += sliceCanvas.height;
    }
  }
  pdf.save(fileName);
}

export function WizardShell({ config }: WizardShellProps) {
  const wizard = useWizardState();
  const [attemptedAdvance, setAttemptedAdvance] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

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

  const result =
    wizard.step.id === "results" ? buildResult(config, wizard.data) : null;

  async function handleCopySummary() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildSummaryText(wizard.data, result));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable — silently ignore; user can re-try.
    }
  }

  async function handleExportPdf() {
    if (!resultsRef.current || !result) return;
    setExporting(true);
    try {
      const safeName = (wizard.data.name.trim() || "scheduling-wizard")
        .replace(/[^a-z0-9-_]+/gi, "-")
        .toLowerCase();
      await exportResultToPdf(resultsRef.current, `${safeName}-estimate.pdf`);
    } finally {
      setExporting(false);
    }
  }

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
        <ResultsStep ref={resultsRef} data={wizard.data} result={result} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleBack}
          disabled={!wizard.canGoBack}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          ← Back
        </button>
        {wizard.step.id === "results" ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={wizard.reset}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-2"
            >
              ↺ Start Over
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              disabled={!result}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? "✓ Copied" : "⧉ Copy Summary"}
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={!result || exporting}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {exporting ? "Exporting…" : "↓ Export PDF"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            disabled={wizard.isLastStep}
            className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next →
          </button>
        )}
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
