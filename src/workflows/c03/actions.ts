import type { ActionDescriptor } from "@/lib/workflow/types";
import { ATTRIBUTE_IDS, PLAN_IDS, type AttributeId, type PlanId } from "./types";

export const actionIds = {
  begin: "c03.action.begin",
  requirements: "c03.action.requirements.toggle",
  explanation: "c03.action.planguide_explanation.toggle",
  compare: "c03.action.route.compare.enter",
  planGuide: "c03.action.route.planguide.enter",
  details: (plan: PlanId) => `c03.action.plan.${plan}.details.open`,
  choose: (plan: PlanId) => `c03.action.plan.${plan}.choose`,
  row: (attribute: AttributeId) => `c03.action.compare.${attribute}.toggle`,
  previous: "c03.action.planguide.previous",
  next: "c03.action.planguide.next",
  returnHub: "c03.action.return_to_hub",
  change: "c03.action.selection.change",
  confirm: "c03.action.selection.confirm",
  finish: "c03.action.workflow.finish",
  abandon: "c03.action.workflow.cannot_complete",
} as const;

export function targetPlan(actionId: string): PlanId | undefined {
  return PLAN_IDS.find((plan) => actionId === actionIds.details(plan) || actionId === actionIds.choose(plan));
}

export function targetAttribute(actionId: string): AttributeId | undefined {
  return ATTRIBUTE_IDS.find((attribute) => actionId === actionIds.row(attribute));
}

export function descriptor(id: string, label: string, family: string, targetId?: string): ActionDescriptor {
  return { id, label, family, ...(targetId ? { targetId } : {}) };
}
