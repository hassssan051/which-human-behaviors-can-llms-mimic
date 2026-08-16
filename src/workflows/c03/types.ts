export const PLAN_IDS = ["lite", "core", "team", "plus"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export const ATTRIBUTE_IDS = [
  "price",
  "members",
  "storage",
  "guest_sharing",
  "version_history",
] as const;
export type AttributeId = (typeof ATTRIBUTE_IDS)[number];

export type C03StateId = "S0" | "S1" | "S2M" | "S2G" | "S2D" | "S3" | "S4" | "ST";
export type C03EndType =
  | "successful_finish"
  | "incorrect_finish_confirmed"
  | "incorrect_finish_unconfirmed"
  | "explicit_abandon"
  | "action_limit"
  | "human_time_limit";

export type RoutePositionVariant = "RP-A" | "RP-B";
export type PlanOrderVariant = "PO-1" | "PO-2" | "PO-3" | "PO-4";

export interface C03Condition {
  routePosition: RoutePositionVariant;
  planOrder: PlanOrderVariant;
}

export interface C03State {
  stateId: C03StateId;
  condition: C03Condition;
  requirementsOpen: boolean;
  explanationOpen: boolean;
  comparisonRowsOpen: AttributeId[];
  guideStep: number | null;
  openedPlanId: PlanId | null;
  provisionalPlanId: PlanId | null;
  confirmedPlanId: PlanId | null;
  precommitmentCutoffReached: boolean;
  goalEverAchieved: boolean;
  goalCurrent: boolean;
  taskEnded: boolean;
  endType: C03EndType | null;
  endingSourceState: Exclude<C03StateId, "S0" | "ST"> | null;
}

export interface C03Plan {
  id: PlanId;
  name: string;
  price: number;
  members: number;
  storage: number;
  guestSharing: boolean;
  versionHistory: number;
}
