"use server";

import { revalidatePath } from "next/cache";

import { isAdminAuthenticated } from "@/lib/admin-auth";
import { writeSchedulingConfig } from "@/lib/config-store";
import type { SchedulingConfig } from "@/types/config";

export type SaveConfigResult =
  | { success: true; lastUpdated: string; version: number }
  | { success: false; error: string };

export async function saveSchedulingConfig(
  config: SchedulingConfig,
): Promise<SaveConfigResult> {
  if (!(await isAdminAuthenticated())) {
    return { success: false, error: "Not authenticated." };
  }
  try {
    const saved = await writeSchedulingConfig(config);
    revalidatePath("/wizard");
    revalidatePath("/admin");
    return {
      success: true,
      lastUpdated: saved.meta.lastUpdated,
      version: saved.meta.version,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to save config.json.",
    };
  }
}
