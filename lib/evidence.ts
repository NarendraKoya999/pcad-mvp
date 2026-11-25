export const evidenceTypes = [
  "Coding exercise", "Project", "Assignment", "Written explanation", "Quiz result", "Demonstration", "Other",
] as const;

export type EvidenceFields = {
  activity_id: string | null;
  evidence_type: (typeof evidenceTypes)[number];
  title: string;
  description: string;
  completed_on: string;
  external_url: string | null;
  confidence: number | null;
};
