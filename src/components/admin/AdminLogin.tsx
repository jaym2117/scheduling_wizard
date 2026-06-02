"use client";

import { useActionState } from "react";

import { adminLoginAction } from "@/actions/admin-auth";

const initialState: { error: string | null } = { error: null };

export function AdminLogin() {
  const [state, formAction, pending] = useActionState(
    adminLoginAction,
    initialState,
  );

  return (
    <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-foreground">Admin Sign-In</h2>
      <p className="mt-1 text-sm text-muted">
        Enter the admin password to edit the scheduling configuration.
      </p>

      <form action={formAction} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="admin-password"
            className="block text-sm font-medium text-foreground"
          >
            Password
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            autoFocus
            className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
            placeholder="Enter password..."
          />
        </div>

        {state.error && (
          <p className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </section>
  );
}
