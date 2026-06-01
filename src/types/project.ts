export type ProjectType =
  | "builder"
  | "contractor-renovator"
  | "retail"
  | "commercial";

export type SpecialMaterial = string;

export interface ProjectInput {
  name: string;
  size: number; // dollars
  contractSignDate: Date;
  siteMeasureDate: Date;
  projectType: ProjectType;
  specialMaterials: SpecialMaterial[];
}

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  builder: "Builder",
  "contractor-renovator": "Contractor / Renovator",
  retail: "Retail",
  commercial: "Commercial",
};
