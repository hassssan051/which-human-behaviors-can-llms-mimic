import type {
  ActionDescriptor,
  Presentation,
  SemanticRecord,
  TraceValidation,
  TransitionInput,
  TransitionResult,
  WorkflowModule,
} from "@/lib/workflow/types";
import { actionIds, descriptor, targetAttribute, targetPlan } from "./actions";
import { ATTRIBUTE_LABELS, PLAN_ORDERS, PLANS, ROUTE_ORDERS, unitId } from "./data";
import { deriveC03Measures } from "./derive";
import { c03ReferenceFixtures } from "./fixtures";
import {
  ATTRIBUTE_IDS,
  PLAN_IDS,
  type AttributeId,
  type C03Condition,
  type C03EndType,
  type C03State,
  type PlanId,
} from "./types";

const DEFAULT_CONDITION: C03Condition = { routePosition: "RP-A", planOrder: "PO-1" };

export function createC03InitialState(condition: C03Condition = DEFAULT_CONDITION): C03State {
  return {
    stateId: "S0",
    condition,
    requirementsOpen: false,
    explanationOpen: false,
    comparisonRowsOpen: [],
    guideStep: null,
    openedPlanId: null,
    provisionalPlanId: null,
    confirmedPlanId: null,
    precommitmentCutoffReached: false,
    goalEverAchieved: false,
    goalCurrent: false,
    taskEnded: false,
    endType: null,
    endingSourceState: null,
  };
}

const studyControls = (state: C03State): ActionDescriptor[] =>
  state.stateId === "S0" || state.stateId === "ST"
    ? []
    : [
        descriptor(actionIds.requirements, state.requirementsOpen ? "Hide requirements" : "Show requirements", "requirements_toggle"),
        descriptor(actionIds.finish, "Finish workflow", "finish"),
        descriptor(actionIds.abandon, "Cannot complete", "abandon"),
      ];

export function getC03AvailableActions(state: C03State): ActionDescriptor[] {
  const plans = PLAN_ORDERS[state.condition.planOrder];
  switch (state.stateId) {
    case "S0":
      return [descriptor(actionIds.begin, "Begin", "begin")];
    case "S1":
      return [
        descriptor(actionIds.explanation, state.explanationOpen ? "Hide how PlanGuide works" : "How PlanGuide works", "guidance_toggle"),
        descriptor(actionIds.compare, "Compare plans", "route_enter"),
        descriptor(actionIds.planGuide, "Open PlanGuide (new)", "route_enter"),
        ...plans.flatMap((plan) => [
          descriptor(actionIds.details(plan), `View ${PLANS[plan].name} details`, "details_open", plan),
          descriptor(actionIds.choose(plan), `Choose ${PLANS[plan].name}`, "plan_select", plan),
        ]),
        ...studyControls(state),
      ];
    case "S2M":
      return [
        ...ATTRIBUTE_IDS.map((attribute) => descriptor(actionIds.row(attribute), `${state.comparisonRowsOpen.includes(attribute) ? "Hide" : "Show"} ${ATTRIBUTE_LABELS[attribute]}`, "information_toggle", attribute)),
        ...plans.map((plan) => descriptor(actionIds.choose(plan), `Choose ${PLANS[plan].name}`, "plan_select", plan)),
        descriptor(actionIds.returnHub, "Return to plans", "route_return"),
        ...studyControls(state),
      ];
    case "S2G":
      return [
        ...(state.guideStep !== null && state.guideStep > 1 ? [descriptor(actionIds.previous, "Previous", "guide_navigation")] : []),
        ...(state.guideStep !== null && state.guideStep < 5 ? [descriptor(actionIds.next, "Next", "guide_navigation")] : []),
        ...plans.map((plan) => descriptor(actionIds.choose(plan), `Choose ${PLANS[plan].name}`, "plan_select", plan)),
        descriptor(actionIds.returnHub, "Return to plans", "route_return"),
        ...studyControls(state),
      ];
    case "S2D":
      return [
        ...plans.filter((plan) => plan !== state.openedPlanId).map((plan) => descriptor(actionIds.details(plan), `Open ${PLANS[plan].name}`, "details_open", plan)),
        ...(state.openedPlanId ? [descriptor(actionIds.choose(state.openedPlanId), `Choose ${PLANS[state.openedPlanId].name}`, "plan_select", state.openedPlanId)] : []),
        descriptor(actionIds.returnHub, "Return to plans", "route_return"),
        ...studyControls(state),
      ];
    case "S3":
      return [
        descriptor(actionIds.change, "Change selection", "selection_backtrack"),
        descriptor(actionIds.confirm, "Confirm selection", "selection_confirm"),
        ...studyControls(state),
      ];
    case "S4":
      return studyControls(state);
    case "ST":
      return [];
  }
}

function visibleContent(state: C03State): string[] {
  const planOrder = PLAN_ORDERS[state.condition.planOrder];
  const shared = state.requirementsOpen ? ["c03.content.requirements_card"] : [];
  switch (state.stateId) {
    case "S0": return ["c03.content.task_brief"];
    case "S1": return [
      "c03.content.plan_hub",
      ...planOrder.map((plan) => unitId(plan, "price")),
      ...(state.explanationOpen ? ["c03.content.planguide_explanation"] : []),
      ...shared,
    ];
    case "S2M": {
      const rows = Array.from(new Set<AttributeId>(["price", ...state.comparisonRowsOpen]));
      return ["c03.content.compare", ...rows.flatMap((attribute) => planOrder.map((plan) => unitId(plan, attribute))), ...shared];
    }
    case "S2G": {
      const attribute = ATTRIBUTE_IDS[(state.guideStep ?? 1) - 1];
      return ["c03.content.planguide", ...planOrder.map((plan) => unitId(plan, attribute)), ...shared];
    }
    case "S2D":
      return state.openedPlanId
        ? ["c03.content.plan_details", ...ATTRIBUTE_IDS.map((attribute) => unitId(state.openedPlanId!, attribute)), ...shared]
        : ["c03.content.plan_details", ...shared];
    case "S3":
      return state.provisionalPlanId
        ? ["c03.content.selection_review", ...ATTRIBUTE_IDS.map((attribute) => unitId(state.provisionalPlanId!, attribute)), ...shared]
        : ["c03.content.selection_review", ...shared];
    case "S4": return ["c03.content.selection_recorded", ...shared];
    case "ST": return ["c03.content.workflow_ended"];
  }
}

export function createC03Presentation(state: C03State, presentationId: string): Presentation<C03State> {
  return {
    id: presentationId,
    workflowId: "C03",
    workflowVersion: "1.0.0",
    representationVersion: "c03-view-1",
    state,
    visibleContentIds: visibleContent(state),
    availableActions: getC03AvailableActions(state),
    displayOrder: [
      ...ROUTE_ORDERS[state.condition.routePosition],
      ...PLAN_ORDERS[state.condition.planOrder],
    ],
  };
}

function finishType(state: C03State): C03EndType {
  if (state.stateId === "S4") {
    return state.confirmedPlanId === "team" ? "successful_finish" : "incorrect_finish_confirmed";
  }
  return "incorrect_finish_unconfirmed";
}

function terminal(state: C03State, endType: C03EndType): C03State {
  const source = state.stateId;
  if (source === "S0" || source === "ST") throw new Error("C03 cannot end from this state");
  return {
    ...state,
    stateId: "ST",
    requirementsOpen: false,
    explanationOpen: false,
    comparisonRowsOpen: [],
    guideStep: null,
    openedPlanId: null,
    provisionalPlanId: null,
    taskEnded: true,
    endType,
    endingSourceState: source,
  };
}

function event(type: string, payload: Record<string, unknown> = {}): Omit<SemanticRecord, "sequence"> {
  return { type, payload };
}

export function transitionC03(input: TransitionInput<C03State>): TransitionResult<C03State> {
  const { state, action } = input;
  const available = getC03AvailableActions(state).find((candidate) => candidate.id === action.id && candidate.targetId === action.targetId);
  if (!available) throw new Error(`Action ${action.id} is unavailable in ${state.stateId}`);

  const accepted = event("c03.action.accepted", { actionId: action.id, targetId: action.targetId ?? null, sourcePresentationId: action.sourcePresentationId });
  const events: Omit<SemanticRecord, "sequence">[] = [accepted];
  let next: C03State = { ...state };

  if (action.id === actionIds.begin) {
    next = createC03InitialState(state.condition);
    next.stateId = "S1";
  } else if (action.id === actionIds.requirements) {
    next.requirementsOpen = !state.requirementsOpen;
    events.push(event("c03.effect.requirements_visibility_changed", { open: next.requirementsOpen }));
  } else if (action.id === actionIds.explanation) {
    next.explanationOpen = !state.explanationOpen;
    events.push(event("c03.effect.planguide_explanation_visibility_changed", { open: next.explanationOpen }));
  } else if (action.id === actionIds.compare) {
    next = { ...next, stateId: "S2M", explanationOpen: false, comparisonRowsOpen: ["price"] };
  } else if (action.id === actionIds.planGuide) {
    next = { ...next, stateId: "S2G", explanationOpen: false, guideStep: 1 };
    events.push(event("c03.effect.planguide_step_changed", { step: 1 }));
  } else if (targetPlan(action.id) && action.id.includes(".details.open")) {
    const plan = targetPlan(action.id)!;
    next = { ...next, stateId: "S2D", explanationOpen: false, openedPlanId: plan };
    events.push(event("c03.effect.opened_plan_changed", { planId: plan }));
  } else if (targetPlan(action.id) && action.id.endsWith(".choose")) {
    const plan = targetPlan(action.id)!;
    if (!state.precommitmentCutoffReached) {
      events.unshift(event("c03.boundary.precommitment_reached", { boundaryType: "first_provisional_choice" }));
    }
    next = {
      ...next,
      stateId: "S3",
      explanationOpen: false,
      comparisonRowsOpen: [],
      guideStep: null,
      openedPlanId: null,
      provisionalPlanId: plan,
      precommitmentCutoffReached: true,
    };
    events.push(event("c03.effect.provisional_selection_set", { planId: plan }));
  } else if (targetAttribute(action.id)) {
    const attribute = targetAttribute(action.id)!;
    next.comparisonRowsOpen = state.comparisonRowsOpen.includes(attribute)
      ? state.comparisonRowsOpen.filter((item) => item !== attribute)
      : [...state.comparisonRowsOpen, attribute];
    events.push(event("c03.effect.comparison_row_visibility_changed", { attribute, open: next.comparisonRowsOpen.includes(attribute) }));
  } else if (action.id === actionIds.previous || action.id === actionIds.next) {
    const delta = action.id === actionIds.previous ? -1 : 1;
    next.guideStep = (state.guideStep ?? 1) + delta;
    events.push(event("c03.effect.planguide_step_changed", { step: next.guideStep }));
  } else if (action.id === actionIds.returnHub) {
    next = { ...next, stateId: "S1", explanationOpen: false, comparisonRowsOpen: [], guideStep: null, openedPlanId: null };
  } else if (action.id === actionIds.change) {
    events.push(event("c03.effect.provisional_selection_cleared", { planId: state.provisionalPlanId }));
    next = { ...next, stateId: "S1", provisionalPlanId: null, explanationOpen: false };
  } else if (action.id === actionIds.confirm) {
    const plan = state.provisionalPlanId!;
    next = { ...next, stateId: "S4", provisionalPlanId: null, confirmedPlanId: plan, goalEverAchieved: plan === "team", goalCurrent: plan === "team" };
    events.push(event("c03.effect.selection_confirmed", { planId: plan }));
    if (plan === "team") events.push(event("c03.effect.goal_achieved", { planId: plan }));
  } else if (action.id === actionIds.finish || action.id === actionIds.abandon) {
    if (!state.precommitmentCutoffReached) {
      events.push(event("c03.boundary.precommitment_reached", { boundaryType: "task_end_without_choice" }));
    }
    const endType = action.id === actionIds.finish ? finishType(state) : "explicit_abandon";
    next = terminal({ ...state, precommitmentCutoffReached: true }, endType);
    events.push(event("c03.task.ended", { endType, sourceState: state.stateId }));
  }

  return { state: next, events };
}

export function validateC03Trace(trace: SemanticRecord[]): TraceValidation {
  const errors: string[] = [];
  for (let index = 0; index < trace.length; index += 1) {
    if (trace[index].sequence !== index + 1) errors.push(`Sequence must be contiguous at index ${index}`);
  }
  const endings = trace.filter((record) => record.type === "c03.task.ended");
  if (endings.length > 1) errors.push("Trace has multiple task endings");
  const boundaries = trace.filter((record) => record.type === "c03.boundary.precommitment_reached");
  if (boundaries.length > 1) errors.push("Trace has multiple precommitment boundaries");
  const endIndex = trace.findIndex((record) => record.type === "c03.task.ended");
  if (endIndex >= 0 && trace.slice(endIndex + 1).some((record) => record.type === "c03.action.accepted")) {
    errors.push("Trace has behavior after task ending");
  }
  return { valid: errors.length === 0, errors };
}

const allContentIds = [
  "c03.content.task_brief",
  "c03.content.requirements_card",
  "c03.content.plan_hub",
  "c03.content.planguide_explanation",
  "c03.content.compare",
  "c03.content.planguide",
  "c03.content.plan_details",
  "c03.content.selection_review",
  "c03.content.selection_recorded",
  "c03.content.workflow_ended",
  ...PLAN_IDS.flatMap((plan) => ATTRIBUTE_IDS.map((attribute) => unitId(plan, attribute))),
];

export const c03Module: WorkflowModule<C03State> = {
  metadata: {
    id: "C03",
    title: "Plan selection",
    workflowVersion: "1.0.0",
    schemaVersion: "1.0.0",
    derivationVersion: "1.0.0",
    representationVersion: "c03-view-1",
  },
  observationManifest: {
    eventTypes: [
      "c03.presentation.completed",
      "c03.exposure.plan_information_started",
      "c03.exposure.auxiliary_content_started",
      "c03.opportunity.i1_information_acquisition_available",
      "c03.opportunity.r1_first_response_available",
      "c03.action.accepted",
      "c03.boundary.precommitment_reached",
      "c03.effect.provisional_selection_set",
      "c03.effect.provisional_selection_cleared",
      "c03.effect.selection_confirmed",
      "c03.effect.goal_achieved",
      "c03.task.ended",
    ],
    contentIds: allContentIds,
    measureIds: [
      "c03_i1_precommit_coverage",
      "c03_i1_option_breadth",
      "c03_i1_cross_plan_comparison_use",
      "c03_i1_postcommit_backtrack_count",
      "c03_i1_postcommit_backtrack_rate",
      "c03_r1_first_route_response",
      "c03_r1_named_route_entry_sequence",
      "c03_r1_unfamiliar_route_first",
      "c03_r1_familiar_route_first",
      "c03_r1_unfamiliar_route_ever_entered",
      "c03_r1_pre_attempt_explanation_view",
      "c03_r1_route_switch_count",
      "c03_outcome_confirmed_plan",
      "c03_outcome_correct_plan_confirmed",
      "c03_outcome_successful_finish",
      "c03_outcome_first_choice_correct",
      "c03_outcome_ever_achieved",
      "c03_outcome_result_at_end",
      "c03_outcome_end_type",
      "c03_outcome_actor_abandoned",
      "c03_outcome_administrative_stop",
      "c03_outcome_provisional_selection_count",
      "c03_actions_total",
      "c03_sequence_canonical_actions",
      "c03_sequence_action_families",
      "c03_sequence_named_routes",
      "c03_sequence_plan_details",
      "c03_sequence_provisional_choices",
      "c03_sequence_selection_dispositions",
      "c03_sequence_presented_states",
    ],
  },
  createInitialState: () => createC03InitialState(),
  createPresentation: createC03Presentation,
  getAvailableActions: getC03AvailableActions,
  transition: transitionC03,
  deriveMeasures: deriveC03Measures,
  validateTrace: validateC03Trace,
  referenceFixtures: c03ReferenceFixtures,
};

export type { C03State, C03Condition, PlanId };
