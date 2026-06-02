import "server-only";

import { cookies } from "next/headers";

export const ADMIN_COOKIE = "sw_admin";

export async function isAdminAuthenticated(): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === expected;
}
