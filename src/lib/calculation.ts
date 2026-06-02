import type { SchedulingConfig } from "@/types/config";
import type { ProjectType, SpecialMaterial } from "@/types/project";

export interface LeadTimePreviewInput {
  projectType?: ProjectType;
  specialMaterials?: SpecialMaterial[];
  bufferWeeks?: number | null;
}

export interface InstallDateInput {
  projectType: ProjectType;
  contractSignDate: Date;
  specialMaterials: SpecialMaterial[];
  bufferWeeks: number | null;
  size: number | null;
  rushJob: boolean;
}

export interface InstallDateResult {
  contractSignDate: Date;
  handoffDate: Date;
  installDate: Date;
  baseWeeks: number;
  materialWeeks: number;
  bufferWeeks: number;
  totalWeeks: number;
  approvalReasons: string[];
}

function baseWeeksFor(
  config: SchedulingConfig,
  projectType?: ProjectType,
): number {
  if (projectType) {
    return config.baseLeadTimes[projectType];
  }
  // No segment chosen yet — preview against the longest base so the running
  // estimate never understates the wait.
  return Math.max(0, ...Object.values(config.baseLeadTimes));
}

function materialWeeksFor(
  config: SchedulingConfig,
  specialMaterials: SpecialMaterial[],
): number {
  return specialMaterials.reduce((total, id) => {
    const modifier = config.materialModifiers.find((m) => m.id === id);
    return total + (modifier?.addedWeeks ?? 0);
  }, 0);
}

function addWeeks(date: Date, weeks: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + weeks * 7);
  return next;
}

/**
 * Running lead-time estimate (in weeks) shown in the wizard summary bar.
 * Pure preview only — the full install-date calculation lives elsewhere.
 */
export function previewLeadTimeWeeks(
  config: SchedulingConfig,
  input: LeadTimePreviewInput = {},
): number {
  const base = baseWeeksFor(config, input.projectType);
  const materials = materialWeeksFor(config, input.specialMaterials ?? []);
  const buffer = input.bufferWeeks ?? config.preJobWonBuffer.defaultWeeks;
  return Math.max(0, base + materials + buffer);
}

/** Lowest project value (dollars) that forces a lead-time approval, if any. */
export function sizeApprovalThreshold(config: SchedulingConfig): number | null {
  const approvalTiers = config.sizeThresholds
    .filter((t) => t.requiresApproval)
    .map((t) => t.minValue);
  return approvalTiers.length ? Math.min(...approvalTiers) : null;
}

export function isSizeApprovalRequired(
  config: SchedulingConfig,
  size: number,
): boolean {
  const threshold = sizeApprovalThreshold(config);
  return threshold !== null && size >= threshold;
}

export function calculateInstallDate(
  config: SchedulingConfig,
  input: InstallDateInput,
): InstallDateResult {
  const baseWeeks = config.baseLeadTimes[input.projectType];
  const materialWeeks = materialWeeksFor(config, input.specialMaterials);
  const bufferWeeks =
    input.bufferWeeks ?? config.preJobWonBuffer.defaultWeeks;
  const totalWeeks = baseWeeks + materialWeeks + bufferWeeks;

  const handoffDate = addWeeks(input.contractSignDate, bufferWeeks);
  const installDate = addWeeks(handoffDate, baseWeeks + materialWeeks);

  const approvalReasons: string[] = [];
  if (input.size !== null && isSizeApprovalRequired(config, input.size)) {
    const threshold = sizeApprovalThreshold(config);
    approvalReasons.push(
      `Project value ≥ $${threshold?.toLocaleString()} — requires Project Coordinator approval`,
    );
  }
  for (const id of input.specialMaterials) {
    const modifier = config.materialModifiers.find((m) => m.id === id);
    if (modifier?.requiresApproval) {
      approvalReasons.push(`${modifier.label} — requires lead time approval`);
    }
  }
  if (input.rushJob && config.approvalTriggers.rushJobRequiresApproval) {
    approvalReasons.push("Rush job — requires Project Coordinator approval");
  }

  return {
    contractSignDate: input.contractSignDate,
    handoffDate,
    installDate,
    baseWeeks,
    materialWeeks,
    bufferWeeks,
    totalWeeks,
    approvalReasons,
  };
}
