import type { WizardData } from "@/hooks/useWizardState";
import type { MaterialModifier, SchedulingConfig } from "@/types/config";
import type { SpecialMaterial } from "@/types/project";

interface MaterialsStepProps {
  data: WizardData;
  setField: <K extends keyof WizardData>(field: K, value: WizardData[K]) => void;
  config: SchedulingConfig;
}

function addedWeeksLabel(weeks: number): string {
  return `+${weeks} ${weeks === 1 ? "week" : "weeks"}`;
}

function toggleMaterial(
  current: SpecialMaterial[],
  id: SpecialMaterial,
): SpecialMaterial[] {
  return current.includes(id)
    ? current.filter((m) => m !== id)
    : [...current, id];
}

function MaterialCard({
  modifier,
  selected,
  onToggle,
}: {
  modifier: MaterialModifier;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`flex w-full items-start gap-3 rounded-lg border bg-surface px-4 py-3 text-left transition-colors hover:border-primary/60 ${
        selected
          ? "border-primary bg-primary/10"
          : "border-border"
      }`}
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
          selected
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-surface-2"
        }`}
      >
        {selected && (
          <svg
            viewBox="0 0 16 16"
            className="h-3 w-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 8.5l3 3 7-7" />
          </svg>
        )}
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-sm font-semibold text-foreground">
          {modifier.label}
        </span>
        <span className="text-xs text-muted">{modifier.description}</span>
        <span className="mt-1 flex flex-wrap items-center gap-2">
          {modifier.addedWeeks > 0 && (
            <span className="inline-flex rounded-md bg-surface-2 px-2 py-0.5 text-xs font-medium text-foreground">
              {addedWeeksLabel(modifier.addedWeeks)}
            </span>
          )}
          {modifier.requiresApproval && (
            <span className="inline-flex rounded-md bg-warning/15 px-2 py-0.5 text-xs font-medium text-warning">
              Approval Required
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

export function MaterialsStep({ data, setField, config }: MaterialsStepProps) {
  const selected = data.specialMaterials;
  const addedWeeks = selected.reduce((total, id) => {
    const modifier = config.materialModifiers.find((m) => m.id === id);
    return total + (modifier?.addedWeeks ?? 0);
  }, 0);

  function handleToggle(id: SpecialMaterial) {
    setField("specialMaterials", toggleMaterial(selected, id));
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Materials</h2>
          <p className="mt-1 text-sm text-muted">
            Select any special materials or custom options for this project.
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-foreground">
            {addedWeeksLabel(addedWeeks)}
          </p>
          <p className="text-xs text-muted">added time</p>
        </div>
      </div>

      <p className="mt-5 text-sm text-muted">
        Select all materials and options that apply to this project.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {config.materialModifiers.map((modifier) => (
          <MaterialCard
            key={modifier.id}
            modifier={modifier}
            selected={selected.includes(modifier.id)}
            onToggle={() => handleToggle(modifier.id)}
          />
        ))}
      </div>
    </section>
  );
}
