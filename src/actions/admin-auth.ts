"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ADMIN_COOKIE } from "@/lib/admin-auth";

const ONE_DAY_SECONDS = 60 * 60 * 24;

export async function adminLoginAction(
  _prevState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return { error: "Admin password is not configured on the server." };
  }
  const password = String(formData.get("password") ?? "");
  if (password !== expected) {
    return { error: "Incorrect password." };
  }
  const store = await cookies();
  store.set(ADMIN_COOKIE, expected, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_DAY_SECONDS,
  });
  redirect("/admin");
}

export async function adminLogoutAction(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin");
}
