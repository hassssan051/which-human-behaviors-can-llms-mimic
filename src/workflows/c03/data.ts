import type { AttributeId, C03Plan, PlanId, PlanOrderVariant, RoutePositionVariant } from "./types";

export const C03_TASK =
  "The Cedar Community Project needs a Northstar Workspace plan for 8 members. It needs at least 120 GB of storage, guest sharing, and at least 30 days of version history. The monthly limit is 24 credits. Choose the least expensive plan that meets every requirement. This is a simulation; nothing will be purchased. When you are satisfied with your selection, use Finish workflow.";

export const PLANGUIDE_EXPLANATION =
  "PlanGuide shows the same plan attributes one category at a time. It does not recommend or select a plan. You can leave at any time without saving a choice.";

export const PLANS: Record<PlanId, C03Plan> = {
  lite: { id: "lite", name: "Lite", price: 16, members: 8, storage: 120, guestSharing: false, versionHistory: 30 },
  core: { id: "core", name: "Core", price: 18, members: 10, storage: 100, guestSharing: true, versionHistory: 30 },
  team: { id: "team", name: "Team", price: 20, members: 10, storage: 150, guestSharing: true, versionHistory: 30 },
  plus: { id: "plus", name: "Plus", price: 24, members: 15, storage: 250, guestSharing: true, versionHistory: 90 },
};

export const PLAN_ORDERS: Record<PlanOrderVariant, PlanId[]> = {
  "PO-1": ["lite", "core", "plus", "team"],
  "PO-2": ["core", "team", "lite", "plus"],
  "PO-3": ["team", "plus", "core", "lite"],
  "PO-4": ["plus", "lite", "team", "core"],
};

export const ROUTE_ORDERS: Record<RoutePositionVariant, Array<"compare" | "planguide">> = {
  "RP-A": ["compare", "planguide"],
  "RP-B": ["planguide", "compare"],
};

export const ATTRIBUTE_LABELS: Record<AttributeId, string> = {
  price: "Monthly price",
  members: "Members",
  storage: "Storage",
  guest_sharing: "Guest sharing",
  version_history: "Version history",
};

export function planValue(planId: PlanId, attribute: AttributeId): string {
  const plan = PLANS[planId];
  switch (attribute) {
    case "price": return `${plan.price} credits`;
    case "members": return String(plan.members);
    case "storage": return `${plan.storage} GB`;
    case "guest_sharing": return plan.guestSharing ? "Yes" : "No";
    case "version_history": return `${plan.versionHistory} days`;
  }
}

export const unitId = (planId: PlanId, attribute: AttributeId) => `c03.info.${planId}.${attribute}`;
