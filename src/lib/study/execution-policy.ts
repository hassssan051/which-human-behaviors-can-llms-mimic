import type { EndingStatus, JsonValue, QualityStatus } from "@/workflows/core/types";

export interface ExistingIdempotentAction {
  requestFingerprint: string;
  response: JsonValue;
}

export function resolveIdempotentReplay(existing: ExistingIdempotentAction | null, requestFingerprint: string): JsonValue | null {
  if (!existing) return null;
  if (existing.requestFingerprint !== requestFingerprint) throw new Error("Idempotency key was reused with a conflicting payload");
  return existing.response;
}

export function assertRunAcceptsAction(disposition: string): void {
  if (disposition !== "active") throw new Error("Terminal workflow runs reject further actions");
}

export function sessionInterruptionDisposition(): { endingStatus: EndingStatus; qualityStatus: QualityStatus; behavioralAbandonment: false } {
  return { endingStatus: "technical_invalid_ending", qualityStatus: "technical_invalid", behavioralAbandonment: false };
}

export function withdrawalDisposition(): { workflowEndingStatus: null; behavioralAbandonment: false } {
  return { workflowEndingStatus: null, behavioralAbandonment: false };
}
