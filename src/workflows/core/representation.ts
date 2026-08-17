import type { ActionDescriptor, Presentation, PresentationReceipt, SemanticAction } from "./types";

const sorted = (values: string[]) => [...values].sort();

export function actionableIds(actions: ActionDescriptor[]): string[] {
  return actions.filter((action) => action.existsInState && action.exposed && action.enabled).map((action) => action.id);
}

export function validatePresentationReceipt(presentation: Presentation, receipt: PresentationReceipt): string[] {
  const errors: string[] = [];
  if (receipt.presentationId !== presentation.id) errors.push("Stale presentation receipt");
  if (JSON.stringify(sorted(receipt.renderedSemanticInformationIds)) !== JSON.stringify(sorted(presentation.exposedInformationIds))) {
    errors.push("Rendered information does not match the canonical presentation");
  }
  if (JSON.stringify(sorted(receipt.renderedSemanticActionIds)) !== JSON.stringify(sorted(actionableIds(presentation.actions)))) {
    errors.push("Rendered actions do not match the canonical presentation");
  }
  return errors;
}

export function validateActionAgainstPresentation(presentation: Presentation, action: Pick<SemanticAction, "id" | "target">): ActionDescriptor {
  const descriptors = presentation.actions.filter((candidate) => candidate.id === action.id);
  if (!descriptors.length) throw new Error("Action is not present in the current presentation");
  const descriptor = descriptors.find((candidate) => candidate.target === action.target);
  if (!descriptor) throw new Error("Action target does not match the current descriptor");
  if (!descriptor.existsInState || !descriptor.exposed || !descriptor.enabled) throw new Error("Action is not currently actionable");
  return descriptor;
}

export function assertAcceptedPresentationReceipt(receiptId: string | null | undefined): asserts receiptId is string {
  if (!receiptId) throw new Error("An accepted presentation receipt is required before substantive action");
}

export function representationEvidenceId(presentationId: string, receiptId: string): string {
  return `human:${presentationId}:${receiptId}`;
}
