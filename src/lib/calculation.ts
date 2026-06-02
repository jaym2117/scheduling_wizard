import type { SchedulingConfig } from "@/types/config";
import type { ProjectType, SpecialMaterial } from "@/types/project";

export interface LeadTimePreviewInput {
  projectType?: ProjectType;
  specialMaterials?: SpecialMaterial[];
  bufferWeeks?: number | null;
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
  const weeks = base + materials + buffer + config.capacityAdjustment;
  return Math.max(0, weeks);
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