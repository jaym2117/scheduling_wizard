interface SummaryBarProps {
  projectName: string;
  projectTypeLabel: string | null;
  materialsCount: number;
  estimateWeeks: number;
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <span className="text-sm text-muted">
      {label}: <span className="font-medium text-foreground">{value}</span>
    </span>
  );
}

export function SummaryBar({
  projectName,
  projectTypeLabel,
  materialsCount,
  estimateWeeks,
}: SummaryBarProps) {
  return (
    <div className="rounded-xl border border-border bg-surface px-6 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <SummaryItem
            label="Project"
            value={projectName.trim() || "Not entered"}
          />
          <SummaryItem label="Type" value={projectTypeLabel ?? "Not selected"} />
          <SummaryItem
            label="Materials"
            value={`${materialsCount} selected`}
          />
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-muted">
            Current estimate
          </p>
          <p className="text-lg font-semibold text-primary">
            {estimateWeeks} {estimateWeeks === 1 ? "week" : "weeks"}
          </p>
        </div>
      </div>
    </div>
  );
}