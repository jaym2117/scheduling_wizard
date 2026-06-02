import { forwardRef } from "react";

import type { WizardData } from "@/hooks/useWizardState";
import type { InstallDateResult } from "@/lib/calculation";
import { PROJECT_TYPE_LABELS } from "@/types/project";

interface ResultsStepProps {
  data: WizardData;
  result: InstallDateResult | null;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function weeksLabel(weeks: number, signed = false): string {
  const prefix = signed ? `+${weeks}` : `${weeks}`;
  return `${prefix} ${weeks === 1 ? "week" : "weeks"}`;
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3l9 5-9 5-9-5 9-5z" strokeLinejoin="round" />
      <path d="M3 13l9 5 9-5" strokeLinejoin="round" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" strokeLinecap="round" />
    </svg>
  );
}

function DocumentIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" strokeLinejoin="round" />
      <path d="M14 3v5h5" strokeLinejoin="round" />
    </svg>
  );
}

function BreakdownCard({
  icon,
  value,
  title,
  description,
}: {
  icon: React.ReactNode;
  value: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="text-muted">{icon}</div>
      <p className="mt-3 text-2xl font-semibold text-foreground">{value}</p>
      <p className="mt-1 text-sm font-medium text-foreground">{title}</p>
      <p className="mt-0.5 text-xs text-muted">{description}</p>
    </div>
  );
}

function DateCard({
  label,
  date,
  description,
  highlight = false,
}: {
  label: string;
  date: string;
  description: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border-2 p-4 ${
        highlight
          ? "border-primary bg-background"
          : "border-border bg-surface"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <p
        className={`mt-2 text-xl font-semibold ${
          highlight ? "text-primary" : "text-foreground"
        }`}
      >
        {date}
      </p>
      <p className="mt-1 text-xs text-muted">{description}</p>
    </div>
  );
}

export const ResultsStep = forwardRef<HTMLDivElement, ResultsStepProps>(
  function ResultsStep({ data, result }, ref) {
    if (!result) {
      return (
        <section className="rounded-xl border border-border bg-surface p-8 text-center">
          <h2 className="text-xl font-semibold text-foreground">Results</h2>
          <p className="mt-2 text-sm text-muted">
            Please complete the previous steps — project type and contract sign
            date are required to calculate the install date.
          </p>
        </section>
      );
    }

    const projectTypeLabel = data.projectType
      ? PROJECT_TYPE_LABELS[data.projectType]
      : "—";
    const breakdownText = [
      `${result.baseWeeks}w base`,
      result.materialWeeks > 0 && `${result.materialWeeks}w materials`,
      `${result.bufferWeeks}w buffer`,
    ]
      .filter(Boolean)
      .join(" + ");

    return (
      <div ref={ref} className="rounded-xl border border-border bg-surface p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-foreground">Results</h2>
        <p className="mt-1 text-sm text-muted">
          Review the calculated lead time and estimated install date.
        </p>

        <div className="mt-5 flex items-start gap-3 rounded-lg border border-border bg-surface-2 px-4 py-3">
          <div className="mt-0.5 text-muted">
            <DocumentIcon />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              Job Folder Summary
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {data.name.trim() || "Untitled project"} —{" "}
              {projectTypeLabel} · For review during Job Check
            </p>
          </div>
        </div>

        {result.approvalReasons.length > 0 && (
          <div className="mt-4 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3">
            <p className="text-sm font-semibold text-warning">
              Lead Time Approval Required
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs text-warning">
              {result.approvalReasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <BreakdownCard
            icon={<ClockIcon />}
            value={weeksLabel(result.baseWeeks)}
            title="Base Lead Time"
            description="Standard segment time"
          />
          <BreakdownCard
            icon={<LayersIcon />}
            value={weeksLabel(result.materialWeeks, true)}
            title="Material Modifiers"
            description="Custom options added"
          />
          <BreakdownCard
            icon={<CalendarIcon />}
            value={weeksLabel(result.bufferWeeks, true)}
            title="Pre-Job Won Buffer"
            description="Sales process time"
          />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <DateCard
            label="Contract Sign Date"
            date={formatDate(result.contractSignDate)}
            description="Timeline anchor"
          />
          <DateCard
            label="Handoff Date"
            date={formatDate(result.handoffDate)}
            description="After site measure & job check"
            highlight
          />
          <DateCard
            label="Estimated Install"
            date={formatDate(result.installDate)}
            description="Target delivery date"
          />
        </div>

        <div className="mt-4 rounded-xl border border-primary bg-background p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">
                Total Lead Time
              </p>
              <p className="mt-1 text-3xl font-semibold text-primary">
                {weeksLabel(result.totalWeeks)}
              </p>
              <p className="mt-1 text-xs text-muted">
                Combined estimate from all factors
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Breakdown
              </p>
              <p className="mt-1 text-sm text-foreground">{breakdownText}</p>
            </div>
          </div>
        </div>

      </div>
    );
  },
);
