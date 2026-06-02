import Link from "next/link";

import { AdminEditor } from "@/components/admin/AdminEditor";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { WizardHeader } from "@/components/wizard/WizardHeader";
import { getSchedulingConfig } from "@/lib/config-store";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const config = authed ? await getSchedulingConfig() : null;

  return (
    <main className="flex min-h-full flex-col">
      <WizardHeader />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              Admin Settings
            </h1>
            <p className="mt-1 text-sm text-muted">
              Update lead times and modifiers used by the wizard.
            </p>
          </div>
          <Link
            href="/wizard"
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            ← Back to wizard
          </Link>
        </div>

        {authed && config ? <AdminEditor initialConfig={config} /> : <AdminLogin />}
      </div>
    </main>
  );
}
