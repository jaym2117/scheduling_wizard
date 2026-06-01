import { readFile } from "node:fs/promises";
import path from "node:path";

import type { SchedulingConfig } from "@/types/config";

const CONFIG_PATH = path.join(process.cwd(), "config.json");

export const DEFAULT_CONFIG: SchedulingConfig = {
  meta: {
    version: 0,
    lastUpdated: "",
    leadTimeSource: "built-in defaults",
    notes: "Fallback config — config.json was missing or malformed.",
  },
  baseLeadTimes: {
    builder: 7,
    "contractor-renovator": 7,
    retail: 7,
    commercial: 7,
  },
  materialModifiers: [],
  sizeThresholds: [
    {
      id: "approval-80k",
      label: "≥ $80,000 (cabinetry) — requires lead time approval",
      minValue: 80000,
      addedWeeks: 0,
      requiresApproval: true,
    },
  ],
  preJobWonBuffer: { minWeeks: 1, maxWeeks: 2, defaultWeeks: 2 },
  capacityAdjustment: 0,
  approvalTriggers: {
    rushJobRequiresApproval: true,
    shorterThanStandardRequiresApproval: true,
  },
};

export async function getSchedulingConfig(): Promise<SchedulingConfig> {
  try {
    const raw = await readFile(CONFIG_PATH, "utf-8");
    return JSON.parse(raw) as SchedulingConfig;
  } catch (error) {
    console.warn(
      `[config-store] Falling back to defaults — could not load ${CONFIG_PATH}:`,
      error,
    );
    return DEFAULT_CONFIG;
  }
}