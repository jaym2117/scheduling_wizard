import type { WizardData } from "@/hooks/useWizardState";
import {
  isSizeApprovalRequired,
  sizeApprovalThreshold,
} from "@/lib/calculation";
import type { SchedulingConfig } from "@/types/config";
import { PROJECT_TYPE_LABELS, type ProjectType } from "@/types/project";

export function isProjectDetailsValid(data: WizardData): boolean {
  return (
    data.name.trim().length > 0 &&
    data.size !== null &&
    data.size > 0 &&
    data.projectType !== "" &&
    data.contractSignDate.trim().length > 0
  );
}

interface ProjectDetailsStepProps {
  data: WizardData;
  setField: <K extends keyof WizardData>(field: K, value: WizardData[K]) => void;
  showErrors: boolean;
  config: SchedulingConfig;
}

const labelClass = "block text-sm font-medium text-foreground";
const controlClass =
  "w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-foreground placeholder:text-muted focus:border-primary focus:outline-none";
const errorClass = "mt-1 text-sm text-danger";
const helperClass = "mt-1 text-sm text-muted";

export function ProjectDetailsStep({
  data,
  setField,
  showErrors,
  config,
}: ProjectDetailsStepProps) {
  const threshold = sizeApprovalThreshold(config);
  const showApprovalWarning =
    data.size !== null && isSizeApprovalRequired(config, data.size);

  const nameError = showErrors && data.name.trim().length === 0;
  const sizeError = showErrors && (data.size === null || data.size <= 0);
  const typeError = showErrors && data.projectType === "";
  const dateError = showErrors && data.contractSignDate.trim().length === 0;

  const projectTypeKeys = Object.keys(config.baseLeadTimes) as ProjectType[];

  return (
    <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
      <h2 className="text-xl font-semibold text-foreground">Project Details</h2>
      <p className="mt-1 text-sm text-muted">
        Enter the basic project information to get started.
      </p>

      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor="project-name" className={labelClass}>
            Project Name
          </label>
          <input
            id="project-name"
            type="text"
            value={data.name}
            onChange={(e) => setField("name", e.target.value)}
            placeholder="Enter project name..."
            className={`mt-1.5 ${controlClass}`}
            aria-invalid={nameError}
          />
          {nameError && <p className={errorClass}>Project name is required.</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="project-size" className={labelClass}>
              Project Size ($)
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                $
              </span>
              <input
                id="project-size"
                type="number"
                min={0}
                step="any"
                inputMode="decimal"
                value={data.size ?? ""}
                onChange={(e) => {
                  const v = e.target.value;
                  const parsed = v === "" ? null : Number(v);
                  setField(
                    "size",
                    parsed === null || Number.isNaN(parsed) ? null : parsed,
                  );
                }}
                placeholder="0.00"
                className={`${controlClass} pl-7`}
                aria-invalid={sizeError}
              />
            </div>
            {sizeError ? (
              <p className={errorClass}>
                Enter a project size greater than $0.
              </p>
            ) : showApprovalWarning ? (
              <p className="mt-1.5 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-warning">
                Lead time approval required — project value is at or above the
                approval threshold.
              </p>
            ) : (
              threshold !== null && (
                <p className={helperClass}>
                  Projects ≥ ${threshold.toLocaleString()} require lead time
                  approval
                </p>
              )
            )}
          </div>

          <div>
            <label htmlFor="project-type" className={labelClass}>
              Project Type
            </label>
            <select
              id="project-type"
              value={data.projectType}
              onChange={(e) =>
                setField("projectType", e.target.value as ProjectType | "")
              }
              className={`mt-1.5 ${controlClass}`}
              aria-invalid={typeError}
            >
              <option value="" disabled>
                Select type...
              </option>
              {projectTypeKeys.map((key) => (
                <option key={key} value={key}>
                  {PROJECT_TYPE_LABELS[key]}
                </option>
              ))}
            </select>
            {typeError && <p className={errorClass}>Select a project type.</p>}
          </div>
        </div>

        <div>
          <label htmlFor="contract-sign-date" className={labelClass}>
            Contract Sign Date
          </label>
          <input
            id="contract-sign-date"
            type="date"
            value={data.contractSignDate}
            onChange={(e) => setField("contractSignDate", e.target.value)}
            className={`mt-1.5 ${controlClass}`}
            aria-invalid={dateError}
          />
          {dateError ? (
            <p className={errorClass}>Contract sign date is required.</p>
          ) : (
            <p className={helperClass}>Anchor date for timeline calculation</p>
          )}
        </div>
      </div>
    </section>
  );
}