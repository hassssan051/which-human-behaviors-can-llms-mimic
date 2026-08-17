import type { EndingStatus, QualityStatus } from "./types";

export const ENDING_STATUSES: EndingStatus[] = [
  "successful_finish",
  "incomplete_finish",
  "explicit_abandonment",
  "administrative_action_limit",
  "human_time_limit",
  "technical_invalid_ending",
];

export const QUALITY_STATUSES: QualityStatus[] = ["valid", "missing_critical_evidence", "technical_invalid"];

export function finishEnding(goalCurrent: boolean): EndingStatus {
  return goalCurrent ? "successful_finish" : "incomplete_finish";
}

export function endingForAction(actionId: string, goalCurrent: boolean): EndingStatus | null {
  if (actionId.endsWith(".finish")) return finishEnding(goalCurrent);
  if (actionId.endsWith(".abandon")) return "explicit_abandonment";
  return null;
}

export function isBehavioralEnding(ending: EndingStatus): boolean {
  return ending === "successful_finish" || ending === "incomplete_finish" || ending === "explicit_abandonment";
}
