export const WORKFLOW_IDS = ["C03", "C04", "C08", "C18", "C19", "C20"] as const;
export type WorkflowId = (typeof WORKFLOW_IDS)[number];

export const WILLIAMS_SEQUENCES: Record<string, WorkflowId[]> = {
  W1: ["C03", "C04", "C20", "C08", "C19", "C18"],
  W2: ["C04", "C08", "C03", "C18", "C20", "C19"],
  W3: ["C08", "C18", "C04", "C19", "C03", "C20"],
  W4: ["C18", "C19", "C08", "C20", "C04", "C03"],
  W5: ["C19", "C20", "C18", "C03", "C08", "C04"],
  W6: ["C20", "C03", "C19", "C04", "C18", "C08"],
};

export interface AssignmentCandidate {
  id: string;
  sequenceId: keyof typeof WILLIAMS_SEQUENCES;
  variantKey: string;
  sequenceUseCount: number;
  variantUseCount: number;
  valid: boolean;
}

export function leastUsedAssignment(
  candidates: AssignmentCandidate[],
  random: () => number = Math.random,
): AssignmentCandidate {
  const valid = candidates.filter((candidate) => candidate.valid);
  if (!valid.length) throw new Error("No valid assignment combination is available");
  const leastSequenceUse = Math.min(...valid.map((candidate) => candidate.sequenceUseCount));
  const sequenceBalanced = valid.filter((candidate) => candidate.sequenceUseCount === leastSequenceUse);
  const leastVariantUse = Math.min(...sequenceBalanced.map((candidate) => candidate.variantUseCount));
  const tied = sequenceBalanced.filter((candidate) => candidate.variantUseCount === leastVariantUse);
  return tied[Math.floor(random() * tied.length)];
}
