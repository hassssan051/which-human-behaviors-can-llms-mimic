export type ParticipantStage = "browser_gate" | "consent" | "practice" | "workflow" | "familiarity" | "complete" | "survey" | "withdrawn";

export function normalizeParticipantStage(stage: string): ParticipantStage {
  return stage === "survey" ? "familiarity" : stage as ParticipantStage;
}

export function finalWorkflowProgression() {
  return { stage: "familiarity" as const, href: "/study/familiarity" };
}
