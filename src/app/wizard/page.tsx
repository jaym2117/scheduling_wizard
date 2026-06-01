import { WizardHeader } from "@/components/wizard/WizardHeader";
import { WizardShell } from "@/components/wizard/WizardShell";
import { getSchedulingConfig } from "@/lib/config-store";

export default async function WizardPage() {
  const config = await getSchedulingConfig();

  return (
    <main className="flex min-h-full flex-col">
      <WizardHeader />
      <WizardShell config={config} />
    </main>
  );
}