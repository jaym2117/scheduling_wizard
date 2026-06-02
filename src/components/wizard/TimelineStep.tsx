import type { WizardData } from "@/hooks/useWizardState";
import type {
  PreJobWonBufferOption,
  SchedulingConfig,
} from "@/types/config";

interface TimelineStepProps {
  data: WizardData;
  setField: <K extends keyof WizardData>(field: K, value: WizardData[K]) => void;
  config: SchedulingConfig;
}

function BufferCard({
  option,
  selected,
  onSelect,
}: {
  option: PreJobWonBufferOption;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex flex-col items-center gap-1 rounded-lg border-2 px-4 py-4 text-center transition-colors hover:border-primary/60 ${
        selected
          ? "border-primary bg-background"
          : "border-border bg-surface"
      }`}
    >
      <span className="text-sm font-semibold text-foreground">
        {option.label}
      </span>
      <span className="text-xs text-muted">{option.description}</span>
    </button>
  );
}

function RushJobToggle({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-border bg-surface px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-foreground">Rush Job Request</p>
        <p className="mt-0.5 text-xs text-muted">
          Enable this if the project requires expedited processing. Rush jobs
          require approval from the Project Coordinator.
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={onToggle}
        className={`relative mt-1 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          enabled ? "bg-primary" : "bg-surface-2 border border-border"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-surface transition-transform ${
            enabled ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

function AfterJobWonPanel() {
  return (
    <div className="rounded-lg border border-border bg-surface-2 p-4">
      <p className="text-sm font-semibold text-foreground">
        What happens after Job Won?
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-foreground">
            Before Job Won (You manage)
          </p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs text-muted">
            <li>Contract signed</li>
            <li>Site measure completed</li>
            <li>Drawings adjusted &amp; approved</li>
            <li>Job check completed</li>
            <li>Deposit collected</li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold text-foreground">
            After Job Won (Manufacturing)
          </p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs text-muted">
            <li>Engineering review</li>
            <li>Purchasing materials</li>
            <li>Production</li>
            <li>Quality check</li>
            <li>Ready for install</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function TimelineStep({ data, setField, config }: TimelineStepProps) {
  const buffer = config.preJobWonBuffer;
  const selectedWeeks = data.bufferWeeks ?? buffer.defaultWeeks;

  return (
    <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
      <h2 className="text-xl font-semibold text-foreground">Timeline</h2>
      <p className="mt-1 text-sm text-muted">
        Configure the pre-Job Won timeline and rush job settings.
      </p>

      <div className="mt-6">
        <h3 className="text-base font-semibold text-foreground">
          Pre-Job Won Buffer
        </h3>
        <p className="mt-1 text-sm text-muted">
          Estimate the time needed between contract signing and submission to
          engineering. This covers site measure, adjustments, and job check.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {buffer.options.map((option) => (
            <BufferCard
              key={option.weeks}
              option={option}
              selected={option.weeks === selectedWeeks}
              onSelect={() => setField("bufferWeeks", option.weeks)}
            />
          ))}
        </div>
      </div>

      <div className="mt-6">
        <RushJobToggle
          enabled={data.rushJob}
          onToggle={() => setField("rushJob", !data.rushJob)}
        />
      </div>

      <div className="mt-6">
        <AfterJobWonPanel />
      </div>
    </section>
  );
}
