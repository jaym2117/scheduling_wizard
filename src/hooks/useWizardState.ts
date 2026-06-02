import { useCallback, useState } from "react";

import type { ProjectType, SpecialMaterial } from "@/types/project";

export const WIZARD_STEPS = [
  {
    id: "project-details",
    title: "Project Details",
    subtitle: "Basic information",
  },
  { id: "materials", title: "Materials", subtitle: "Special options" },
  { id: "timeline", title: "Timeline", subtitle: "Buffer & rush" },
  { id: "results", title: "Results", subtitle: "Install estimate" },
] as const;

export type WizardStepId = (typeof WIZARD_STEPS)[number]["id"];

export interface WizardData {
  name: string;
  size: number | null;
  projectType: ProjectType | "";
  contractSignDate: string; // yyyy-mm-dd
  specialMaterials: SpecialMaterial[];
  bufferWeeks: number | null;
  rushJob: boolean;
}

const INITIAL_DATA: WizardData = {
  name: "",
  size: null,
  projectType: "",
  contractSignDate: "",
  specialMaterials: [],
  bufferWeeks: null,
  rushJob: false,
};

export function useWizardState() {
  const [stepIndex, setStepIndex] = useState(0);
  const [data, setData] = useState<WizardData>(INITIAL_DATA);

  const setField = useCallback(
    <K extends keyof WizardData>(field: K, value: WizardData[K]) => {
      setData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const goNext = useCallback(() => {
    setStepIndex((i) => Math.min(i + 1, WIZARD_STEPS.length - 1));
  }, []);

  const goBack = useCallback(() => {
    setStepIndex((i) => Math.max(i - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setData(INITIAL_DATA);
    setStepIndex(0);
  }, []);

  return {
    steps: WIZARD_STEPS,
    stepIndex,
    step: WIZARD_STEPS[stepIndex],
    data,
    setField,
    goNext,
    goBack,
    reset,
    canGoBack: stepIndex > 0,
    isLastStep: stepIndex === WIZARD_STEPS.length - 1,
  };
}