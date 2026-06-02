import type { ProjectType, SpecialMaterial } from "./project";

export interface MaterialModifier {
  id: SpecialMaterial;
  label: string;
  description: string;
  addedWeeks: number;
  requiresApproval: boolean;
}

export interface SizeThreshold {
  id: string;
  label: string;
  minValue: number; // dollars
  addedWeeks: number;
  requiresApproval: boolean;
}

export interface PreJobWonBufferOption {
  weeks: number;
  label: string;
  description: string;
}

export interface PreJobWonBuffer {
  defaultWeeks: number;
  options: PreJobWonBufferOption[];
}

export interface ApprovalTriggers {
  rushJobRequiresApproval: boolean;
  shorterThanStandardRequiresApproval: boolean;
}

export interface ConfigMeta {
  version: number;
  lastUpdated: string;
  leadTimeSource: string;
  notes: string;
}

export interface SchedulingConfig {
  meta: ConfigMeta;
  baseLeadTimes: Record<ProjectType, number>; // in weeks
  materialModifiers: MaterialModifier[];
  sizeThresholds: SizeThreshold[];
  preJobWonBuffer: PreJobWonBuffer;
  capacityAdjustment: number;
  approvalTriggers: ApprovalTriggers;
}