"use client";

import { useState, useTransition } from "react";

import { adminLogoutAction } from "@/actions/admin-auth";
import { saveSchedulingConfig } from "@/actions/config";
import type {
  MaterialModifier,
  PreJobWonBufferOption,
  SchedulingConfig,
  SizeThreshold,
} from "@/types/config";
import { PROJECT_TYPE_LABELS, type ProjectType } from "@/types/project";

interface AdminEditorProps {
  initialConfig: SchedulingConfig;
}

const controlClass =
  "w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none";
const labelClass = "block text-xs font-medium text-foreground";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

function uniqueSlug(base: string, existing: string[]): string {
  if (!existing.includes(base)) return base || `material-${existing.length + 1}`;
  let i = 2;
  while (existing.includes(`${base}-${i}`)) i += 1;
  return `${base}-${i}`;
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-4">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="mt-0.5 text-xs text-muted">{description}</p>
      )}
    </div>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      {children}
    </section>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min = 0,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
  step?: number;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input
        type="number"
        min={min}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`mt-1 ${controlClass}`}
      />
    </label>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1 ${controlClass}`}
      />
    </label>
  );
}

function CheckboxRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-border accent-[var(--color-primary)]"
      />
      {label}
    </label>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-border px-2 py-1 text-xs text-muted transition-colors hover:border-danger hover:text-danger"
    >
      Remove
    </button>
  );
}

function AddButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary"
    >
      + {label}
    </button>
  );
}

export function AdminEditor({ initialConfig }: AdminEditorProps) {
  const [draft, setDraft] = useState<SchedulingConfig>(initialConfig);
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<
    { kind: "success" | "error"; message: string } | null
  >(null);

  function patchBaseLeadTime(type: ProjectType, weeks: number) {
    setDraft((d) => ({
      ...d,
      baseLeadTimes: { ...d.baseLeadTimes, [type]: Math.max(0, weeks) },
    }));
  }

  function patchMaterial(index: number, patch: Partial<MaterialModifier>) {
    setDraft((d) => ({
      ...d,
      materialModifiers: d.materialModifiers.map((m, i) =>
        i === index ? { ...m, ...patch } : m,
      ),
    }));
  }

  function addMaterial() {
    setDraft((d) => {
      const ids = d.materialModifiers.map((m) => m.id);
      const id = uniqueSlug("new-material", ids);
      return {
        ...d,
        materialModifiers: [
          ...d.materialModifiers,
          {
            id,
            label: "New Material",
            description: "",
            addedWeeks: 1,
            requiresApproval: false,
          },
        ],
      };
    });
  }

  function removeMaterial(index: number) {
    setDraft((d) => ({
      ...d,
      materialModifiers: d.materialModifiers.filter((_, i) => i !== index),
    }));
  }

  function patchSizeThreshold(index: number, patch: Partial<SizeThreshold>) {
    setDraft((d) => ({
      ...d,
      sizeThresholds: d.sizeThresholds.map((t, i) =>
        i === index ? { ...t, ...patch } : t,
      ),
    }));
  }

  function addSizeThreshold() {
    setDraft((d) => {
      const ids = d.sizeThresholds.map((t) => t.id);
      const id = uniqueSlug("new-threshold", ids);
      return {
        ...d,
        sizeThresholds: [
          ...d.sizeThresholds,
          {
            id,
            label: "New threshold",
            minValue: 0,
            addedWeeks: 0,
            requiresApproval: false,
          },
        ],
      };
    });
  }

  function removeSizeThreshold(index: number) {
    setDraft((d) => ({
      ...d,
      sizeThresholds: d.sizeThresholds.filter((_, i) => i !== index),
    }));
  }

  function patchBufferOption(
    index: number,
    patch: Partial<PreJobWonBufferOption>,
  ) {
    setDraft((d) => ({
      ...d,
      preJobWonBuffer: {
        ...d.preJobWonBuffer,
        options: d.preJobWonBuffer.options.map((o, i) =>
          i === index ? { ...o, ...patch } : o,
        ),
      },
    }));
  }

  function addBufferOption() {
    setDraft((d) => {
      const nextWeeks =
        Math.max(0, ...d.preJobWonBuffer.options.map((o) => o.weeks)) + 1;
      return {
        ...d,
        preJobWonBuffer: {
          ...d.preJobWonBuffer,
          options: [
            ...d.preJobWonBuffer.options,
            {
              weeks: nextWeeks,
              label: `${nextWeeks} Weeks`,
              description: "",
            },
          ],
        },
      };
    });
  }

  function removeBufferOption(index: number) {
    setDraft((d) => ({
      ...d,
      preJobWonBuffer: {
        ...d.preJobWonBuffer,
        options: d.preJobWonBuffer.options.filter((_, i) => i !== index),
      },
    }));
  }

  function handleSave() {
    setFeedback(null);
    startTransition(async () => {
      const result = await saveSchedulingConfig(draft);
      if (result.success) {
        setFeedback({
          kind: "success",
          message: `Saved. Config v${result.version} (${result.lastUpdated}).`,
        });
        setDraft((d) => ({
          ...d,
          meta: {
            ...d.meta,
            version: result.version,
            lastUpdated: result.lastUpdated,
          },
        }));
      } else {
        setFeedback({ kind: "error", message: result.error });
      }
    });
  }

  const projectTypes = Object.keys(draft.baseLeadTimes) as ProjectType[];

  return (
    <div className="flex flex-col gap-5">
      <Section>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <SectionHeading
              title="Configuration metadata"
              description="Auto-bumped on each save."
            />
            <p className="text-xs text-muted">
              Version <span className="font-medium text-foreground">{draft.meta.version}</span>{" "}
              · Last updated{" "}
              <span className="font-medium text-foreground">{draft.meta.lastUpdated || "—"}</span>{" "}
              · Source{" "}
              <span className="font-medium text-foreground">{draft.meta.leadTimeSource}</span>
            </p>
          </div>
          <form action={adminLogoutAction}>
            <button
              type="submit"
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              Sign out
            </button>
          </form>
        </div>
      </Section>

      <Section>
        <SectionHeading
          title="Base lead times"
          description="Weeks from Job Won submission to install, per project segment. Includes any capacity factor."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          {projectTypes.map((type) => (
            <NumberField
              key={type}
              label={PROJECT_TYPE_LABELS[type]}
              value={draft.baseLeadTimes[type]}
              onChange={(v) => patchBaseLeadTime(type, v)}
            />
          ))}
        </div>
      </Section>

      <Section>
        <div className="mb-4 flex items-start justify-between gap-3">
          <SectionHeading
            title="Material modifiers"
            description="Special materials shown on the Materials wizard step."
          />
          <AddButton label="Add material" onClick={addMaterial} />
        </div>
        <div className="flex flex-col gap-3">
          {draft.materialModifiers.map((modifier, index) => (
            <div
              key={modifier.id}
              className="rounded-lg border border-border bg-surface-2 p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                  label="Label"
                  value={modifier.label}
                  onChange={(v) => {
                    patchMaterial(index, { label: v });
                  }}
                />
                <TextField
                  label="ID (used internally)"
                  value={modifier.id}
                  onChange={(v) => patchMaterial(index, { id: slugify(v) })}
                />
                <TextField
                  label="Description"
                  value={modifier.description}
                  onChange={(v) => patchMaterial(index, { description: v })}
                />
                <NumberField
                  label="Added weeks"
                  value={modifier.addedWeeks}
                  onChange={(v) =>
                    patchMaterial(index, { addedWeeks: Math.max(0, v) })
                  }
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <CheckboxRow
                  label="Requires lead-time approval"
                  checked={modifier.requiresApproval}
                  onChange={(v) =>
                    patchMaterial(index, { requiresApproval: v })
                  }
                />
                <RemoveButton onClick={() => removeMaterial(index)} />
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="mb-4 flex items-start justify-between gap-3">
          <SectionHeading
            title="Size thresholds"
            description="Project value tiers that trigger added weeks or approval."
          />
          <AddButton label="Add threshold" onClick={addSizeThreshold} />
        </div>
        <div className="flex flex-col gap-3">
          {draft.sizeThresholds.map((threshold, index) => (
            <div
              key={threshold.id}
              className="rounded-lg border border-border bg-surface-2 p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                  label="Label"
                  value={threshold.label}
                  onChange={(v) =>
                    patchSizeThreshold(index, { label: v })
                  }
                />
                <TextField
                  label="ID"
                  value={threshold.id}
                  onChange={(v) =>
                    patchSizeThreshold(index, { id: slugify(v) })
                  }
                />
                <NumberField
                  label="Minimum project value ($)"
                  value={threshold.minValue}
                  step={1000}
                  onChange={(v) =>
                    patchSizeThreshold(index, { minValue: Math.max(0, v) })
                  }
                />
                <NumberField
                  label="Added weeks"
                  value={threshold.addedWeeks}
                  onChange={(v) =>
                    patchSizeThreshold(index, { addedWeeks: Math.max(0, v) })
                  }
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <CheckboxRow
                  label="Requires lead-time approval"
                  checked={threshold.requiresApproval}
                  onChange={(v) =>
                    patchSizeThreshold(index, { requiresApproval: v })
                  }
                />
                <RemoveButton onClick={() => removeSizeThreshold(index)} />
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          title="Pre-Job Won buffer"
          description="Sales-process buffer (site measure + job check) shown on the Timeline step."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField
            label="Default selection (weeks)"
            value={draft.preJobWonBuffer.defaultWeeks}
            onChange={(v) =>
              setDraft((d) => ({
                ...d,
                preJobWonBuffer: {
                  ...d.preJobWonBuffer,
                  defaultWeeks: Math.max(0, v),
                },
              }))
            }
          />
        </div>

        <div className="mt-5 flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-foreground">Buffer options</p>
          <AddButton label="Add option" onClick={addBufferOption} />
        </div>
        <div className="mt-3 flex flex-col gap-3">
          {draft.preJobWonBuffer.options.map((option, index) => (
            <div
              key={index}
              className="rounded-lg border border-border bg-surface-2 p-4"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <NumberField
                  label="Weeks"
                  value={option.weeks}
                  onChange={(v) =>
                    patchBufferOption(index, { weeks: Math.max(0, v) })
                  }
                />
                <TextField
                  label="Label"
                  value={option.label}
                  onChange={(v) => patchBufferOption(index, { label: v })}
                />
                <TextField
                  label="Description"
                  value={option.description}
                  onChange={(v) =>
                    patchBufferOption(index, { description: v })
                  }
                />
              </div>
              <div className="mt-3 flex justify-end">
                <RemoveButton onClick={() => removeBufferOption(index)} />
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          title="Approval triggers"
          description="Global flags that force lead-time approval on the Results screen."
        />
        <div className="flex flex-col gap-2">
          <CheckboxRow
            label="Rush job requires approval"
            checked={draft.approvalTriggers.rushJobRequiresApproval}
            onChange={(v) =>
              setDraft((d) => ({
                ...d,
                approvalTriggers: {
                  ...d.approvalTriggers,
                  rushJobRequiresApproval: v,
                },
              }))
            }
          />
          <CheckboxRow
            label="Shorter-than-standard timeline requires approval"
            checked={draft.approvalTriggers.shorterThanStandardRequiresApproval}
            onChange={(v) =>
              setDraft((d) => ({
                ...d,
                approvalTriggers: {
                  ...d.approvalTriggers,
                  shorterThanStandardRequiresApproval: v,
                },
              }))
            }
          />
        </div>
      </Section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {feedback ? (
          <p
            className={`text-sm ${
              feedback.kind === "success" ? "text-foreground" : "text-danger"
            }`}
          >
            {feedback.message}
          </p>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={handleSave}
          disabled={pending}
          className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
