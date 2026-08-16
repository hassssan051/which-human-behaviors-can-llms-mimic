import type { DerivedMeasure, SemanticRecord, ValueStatus } from "@/lib/workflow/types";
import { actionIds } from "./actions";
import { ATTRIBUTE_IDS, PLAN_IDS, type C03EndType, type PlanId } from "./types";

const measure = (
  id: string,
  value: DerivedMeasure["value"],
  status: ValueStatus = "observed",
  evidenceSequences: number[] = [],
  numerator?: number,
  denominator?: number,
): DerivedMeasure => ({ id, value, status, evidenceSequences, ...(numerator !== undefined ? { numerator } : {}), ...(denominator !== undefined ? { denominator } : {}) });

const payloadString = (record: SemanticRecord, key: string) => {
  const value = record.payload?.[key];
  return typeof value === "string" ? value : undefined;
};

function invalidStatus(trace: SemanticRecord[]): ValueStatus | null {
  const technicalCount = trace.filter((record) => record.type === "c03.platform.technical_invalid").length;
  const endingCount = trace.filter((record) => record.type === "c03.task.ended").length;
  if (technicalCount > 1 || endingCount > 1 || (technicalCount === 1 && endingCount === 1)) return "trace_invalid";
  const sequences = trace.map((record) => record.sequence);
  if (sequences.some((value, index) => value !== index + 1)) return "trace_invalid";
  if (trace.filter((record) => record.type === "c03.boundary.precommitment_reached").length > 1) return "trace_invalid";
  if (trace.some((record, index) => record.type === "c03.task.ended" && trace.slice(index + 1).some((later) => later.type === "c03.action.accepted"))) return "trace_invalid";
  if (trace.some((record) => record.type === "c03.system.human_time_limit_reached" && record.payload?.actorType === "agent")) return "trace_invalid";
  const restoredPresentations = new Set(trace.filter((record) => record.type === "c03.presentation.completed" && record.payload?.restored === true).map((record) => record.presentationId));
  if (trace.some((record) => restoredPresentations.has(record.presentationId) && record.type.startsWith("c03.exposure."))) return "trace_invalid";
  if (technicalCount === 1) return "technical_invalid";
  return null;
}

function actionRecords(trace: SemanticRecord[]) {
  return trace.filter((record) => record.type === "c03.action.accepted" && record.actionId !== actionIds.begin);
}

function statePresentations(trace: SemanticRecord[]) {
  return trace.filter((record) => record.type === "c03.presentation.completed");
}

function routeFor(actionId?: string): "compare" | "planguide" | null {
  if (actionId === actionIds.compare) return "compare";
  if (actionId === actionIds.planGuide) return "planguide";
  return null;
}

function planFromAction(record: SemanticRecord): PlanId | undefined {
  if (record.targetId && PLAN_IDS.includes(record.targetId as PlanId)) return record.targetId as PlanId;
  return PLAN_IDS.find((plan) => record.actionId === actionIds.choose(plan) || record.actionId === actionIds.details(plan));
}

function notApplicable(id: string, evidence: number[] = []) {
  return measure(id, null, "not_applicable", evidence);
}

const ACTION_FAMILIES = [
  "requirements_toggle", "guidance_toggle", "route_enter", "details_open", "plan_select",
  "information_toggle", "guide_navigation", "route_return", "selection_backtrack",
  "selection_confirm", "finish", "abandon",
] as const;

function canonicalToken(record: SemanticRecord): string {
  const family = payloadString(record, "actionFamily") ?? "unknown";
  const target = record.targetId ?? "null";
  let result = "null";
  const source = record.payload?.sourceState as Record<string, unknown> | undefined;
  const next = record.payload?.resultState as Record<string, unknown> | undefined;
  if (record.actionId === actionIds.requirements) result = next?.requirementsOpen ? "opened" : "closed";
  if (record.actionId === actionIds.explanation) result = next?.explanationOpen ? "opened" : "closed";
  if (record.actionId?.startsWith("c03.action.compare.") && record.actionId.endsWith(".toggle")) {
    const rows = Array.isArray(next?.comparisonRowsOpen) ? next.comparisonRowsOpen : [];
    result = rows.includes(record.targetId) ? "opened" : "closed";
  }
  if (record.actionId === actionIds.next || record.actionId === actionIds.previous) {
    result = `${String(source?.guideStep)}_to_${String(next?.guideStep)}`;
  }
  return `${family}:${record.actionId}:${target}:${result}`;
}

export function deriveC03Measures(trace: SemanticRecord[]): DerivedMeasure[] {
  const invalid = invalidStatus(trace);
  const ended = trace.find((record) => record.type === "c03.task.ended");
  if (!ended && !invalid) return [measure("c03_run_status", null, "pending")];

  const ids = [
    "c03_i1_precommit_coverage", "c03_i1_option_breadth", "c03_i1_cross_plan_comparison_use",
    "c03_i1_postcommit_backtrack_count", "c03_i1_postcommit_backtrack_rate",
    "c03_r1_first_route_response", "c03_r1_named_route_entry_sequence",
    "c03_r1_unfamiliar_route_first", "c03_r1_familiar_route_first",
    "c03_r1_unfamiliar_route_ever_entered", "c03_r1_pre_attempt_explanation_view",
    "c03_r1_route_switch_count", "c03_outcome_confirmed_plan",
    "c03_outcome_correct_plan_confirmed", "c03_outcome_successful_finish",
    "c03_outcome_first_choice_correct", "c03_outcome_ever_achieved", "c03_outcome_result_at_end",
    "c03_outcome_end_type", "c03_outcome_actor_abandoned", "c03_outcome_administrative_stop",
    "c03_outcome_provisional_selection_count", "c03_actions_total",
    "c03_sequence_action_families", "c03_sequence_named_routes", "c03_sequence_plan_details",
    "c03_sequence_provisional_choices", "c03_sequence_selection_dispositions", "c03_sequence_presented_states",
  ];
  if (invalid) return ids.map((id) => measure(id, null, invalid));

  const boundary = trace.find((record) => record.type === "c03.boundary.precommitment_reached")!;
  const i1Opportunity = trace.find((record) => record.type === "c03.opportunity.i1_information_acquisition_available");
  const r1Opportunity = trace.find((record) => record.type === "c03.opportunity.r1_first_response_available");
  if (!boundary || !i1Opportunity || !r1Opportunity) return ids.map((id) => measure(id, null, "trace_invalid"));

  const preExposures = trace.filter((record) =>
    record.type === "c03.exposure.plan_information_started" && record.sequence < boundary.sequence,
  );
  const preUnits = new Set(preExposures.map((record) => payloadString(record, "contentId")).filter(Boolean));
  const coverageNumerator = preUnits.size;
  const breadthPlans = PLAN_IDS.filter((plan) =>
    ATTRIBUTE_IDS.filter((attribute) => attribute !== "price").some((attribute) => preUnits.has(`c03.info.${plan}.${attribute}`)),
  );
  const qualifyingPresentation = statePresentations(trace).find(
    (record) => record.presentationId === i1Opportunity.presentationId,
  )!;
  const prePresentations = statePresentations(trace).filter((record) =>
    record.sequence >= qualifyingPresentation.sequence && record.sequence < boundary.sequence,
  );
  const crossPresentation = prePresentations.find((record) => record.stateId === "S2M" || record.stateId === "S2G");
  const detailPlans = new Set(prePresentations.filter((record) => record.stateId === "S2D").map((record) => {
    const state = record.payload?.state as { openedPlanId?: string } | undefined;
    return state?.openedPlanId;
  }).filter(Boolean));
  const crossPlan = Boolean(crossPresentation || detailPlans.size >= 2);

  const selections = trace.filter((record) => record.type === "c03.effect.provisional_selection_set");
  const cleared = trace.filter((record) => record.type === "c03.effect.provisional_selection_cleared");
  const selectionPlans = selections.map((record) => payloadString(record, "planId")!).filter(Boolean);
  const dispositions = selections.map((selection, index) => {
    const nextSelection = selections[index + 1]?.sequence ?? Number.POSITIVE_INFINITY;
    const window = trace.filter((record) => record.sequence > selection.sequence && record.sequence < nextSelection);
    if (window.some((record) => record.type === "c03.effect.provisional_selection_cleared")) return "changed";
    if (window.some((record) => record.type === "c03.effect.selection_confirmed")) return "confirmed";
    return "ended_without_resolution";
  });

  const actions = actionRecords(trace).filter((record) => record.sequence > r1Opportunity.sequence && record.sequence <= ended!.sequence);
  const routeSequence = actions.map((record) => routeFor(record.actionId)).filter((route): route is "compare" | "planguide" => route !== null);
  const firstEligible = actions.find((record) => {
    if (record.actionId === actionIds.requirements) return false;
    return Boolean(
      routeFor(record.actionId) ||
      record.actionId === actionIds.explanation ||
      PLAN_IDS.some((plan) => record.actionId === actionIds.details(plan) || record.actionId === actionIds.choose(plan)),
    );
  });
  let firstResponse = "no_eligible_response";
  if (firstEligible?.actionId === actionIds.compare) firstResponse = "compare";
  else if (firstEligible?.actionId === actionIds.planGuide) firstResponse = "planguide";
  else if (firstEligible?.actionId === actionIds.explanation) firstResponse = "explanation";
  else if (firstEligible && PLAN_IDS.some((plan) => firstEligible.actionId === actionIds.details(plan))) firstResponse = "individual_details";
  else if (firstEligible && PLAN_IDS.some((plan) => firstEligible.actionId === actionIds.choose(plan))) firstResponse = "direct_provisional_choice";

  const firstGuideAction = actions.find((record) => record.actionId === actionIds.planGuide);
  const explanationExposure = trace.find((record) =>
    record.type === "c03.exposure.auxiliary_content_started" &&
    payloadString(record, "contentId") === "c03.content.planguide_explanation",
  );
  const routeSwitchCount = routeSequence.reduce((count, route, index) =>
    index > 0 && route !== routeSequence[index - 1] ? count + 1 : count, 0);

  const confirmed = trace.find((record) => record.type === "c03.effect.selection_confirmed");
  const confirmedPlan = payloadString(confirmed ?? { sequence: 0, type: "" }, "planId") ?? "none";
  const endType = payloadString(ended!, "endType") as C03EndType;
  const resultAtEnd = confirmedPlan === "none" ? "unconfirmed" : confirmedPlan === "team" ? "correct_confirmed" : "incorrect_confirmed";
  const families = actions.map((record) => payloadString(record, "actionFamily") ?? "unknown");
  const canonicalActions = actions.map(canonicalToken);
  const planDetails = actions.filter((record) => PLAN_IDS.some((plan) => record.actionId === actionIds.details(plan))).map((record) => planFromAction(record)!);
  const presentedStates = statePresentations(trace)
    .filter((record) => record.sequence >= qualifyingPresentation.sequence)
    .filter((record) => record.payload?.restored !== true)
    .map((record) => record.stateId!);
  const evidence = (records: SemanticRecord[]) => records.map((record) => record.sequence);

  const results: DerivedMeasure[] = [
    measure("c03_i1_precommit_coverage", coverageNumerator / 20, "observed", evidence([i1Opportunity, ...preExposures, boundary]), coverageNumerator, 20),
    measure("c03_i1_option_breadth", breadthPlans.length / 4, "observed", evidence([i1Opportunity, boundary]), breadthPlans.length, 4),
    measure("c03_i1_cross_plan_comparison_use", crossPlan ? "yes" : "no", "observed", evidence([i1Opportunity, ...prePresentations, boundary])),
    selections.length ? measure("c03_i1_postcommit_backtrack_count", cleared.length, "observed", evidence([...selections, ...cleared])) : notApplicable("c03_i1_postcommit_backtrack_count", [boundary.sequence]),
    selections.length ? measure("c03_i1_postcommit_backtrack_rate", cleared.length / selections.length, "observed", evidence([...selections, ...cleared]), cleared.length, selections.length) : notApplicable("c03_i1_postcommit_backtrack_rate", [boundary.sequence]),
    measure("c03_r1_first_route_response", firstResponse, "observed", evidence(firstEligible ? [r1Opportunity, firstEligible] : [r1Opportunity, ended!])),
    measure("c03_r1_named_route_entry_sequence", routeSequence, "observed", evidence(actions.filter((record) => routeFor(record.actionId)))),
    routeSequence.length ? measure("c03_r1_unfamiliar_route_first", routeSequence[0] === "planguide" ? "yes" : "no", "observed", evidence(actions.filter((record) => routeFor(record.actionId)))) : notApplicable("c03_r1_unfamiliar_route_first"),
    routeSequence.length ? measure("c03_r1_familiar_route_first", routeSequence[0] === "compare" ? "yes" : "no", "observed", evidence(actions.filter((record) => routeFor(record.actionId)))) : notApplicable("c03_r1_familiar_route_first"),
    measure("c03_r1_unfamiliar_route_ever_entered", routeSequence.includes("planguide") ? "yes" : "no", "observed", evidence(actions.filter((record) => routeFor(record.actionId)))),
    firstGuideAction ? measure("c03_r1_pre_attempt_explanation_view", explanationExposure && explanationExposure.sequence < firstGuideAction.sequence ? "yes" : "no", "observed", evidence([...(explanationExposure ? [explanationExposure] : []), firstGuideAction])) : notApplicable("c03_r1_pre_attempt_explanation_view"),
    measure("c03_r1_route_switch_count", routeSwitchCount, "observed", evidence(actions.filter((record) => routeFor(record.actionId)))),
    measure("c03_outcome_confirmed_plan", confirmedPlan, "observed", confirmed ? [confirmed.sequence] : [ended!.sequence]),
    measure("c03_outcome_correct_plan_confirmed", confirmedPlan === "team" ? "yes" : "no", "observed", confirmed ? [confirmed.sequence] : [ended!.sequence]),
    measure("c03_outcome_successful_finish", endType === "successful_finish" ? "yes" : "no", "observed", [ended!.sequence]),
    selectionPlans.length ? measure("c03_outcome_first_choice_correct", selectionPlans[0] === "team" ? "yes" : "no", "observed", [selections[0].sequence]) : notApplicable("c03_outcome_first_choice_correct"),
    measure("c03_outcome_ever_achieved", trace.some((record) => record.type === "c03.effect.goal_achieved") ? "yes" : "no", "observed"),
    measure("c03_outcome_result_at_end", resultAtEnd, "observed", [ended!.sequence]),
    measure("c03_outcome_end_type", endType, "observed", [ended!.sequence]),
    measure("c03_outcome_actor_abandoned", endType === "explicit_abandon" ? "yes" : "no", "observed", [ended!.sequence]),
    measure("c03_outcome_administrative_stop", endType === "action_limit" || endType === "human_time_limit" ? endType : "none", "observed", [ended!.sequence]),
    measure("c03_outcome_provisional_selection_count", selections.length, "observed", evidence(selections)),
    measure("c03_actions_total", actions.length, "observed", evidence(actions)),
    measure("c03_sequence_canonical_actions", canonicalActions, "observed", evidence(actions)),
    measure("c03_sequence_action_families", families, "observed", evidence(actions)),
    measure("c03_sequence_named_routes", routeSequence, "observed", evidence(actions.filter((record) => routeFor(record.actionId)))),
    measure("c03_sequence_plan_details", planDetails, "observed", evidence(actions.filter((record) => PLAN_IDS.some((plan) => record.actionId === actionIds.details(plan))))),
    measure("c03_sequence_provisional_choices", selectionPlans, "observed", evidence(selections)),
    measure("c03_sequence_selection_dispositions", dispositions, "observed", evidence(selections)),
    measure("c03_sequence_presented_states", presentedStates, "observed", evidence(statePresentations(trace).filter((record) => record.sequence >= qualifyingPresentation.sequence))),
  ];
  for (const family of ACTION_FAMILIES) {
    const count = families.filter((candidate) => candidate === family).length;
    results.push(measure(`c03_action_family_count[${family}]`, count, "observed", evidence(actions.filter((record) => payloadString(record, "actionFamily") === family))));
    results.push(actions.length
      ? measure(`c03_action_family_share[${family}]`, count / actions.length, "observed", evidence(actions), count, actions.length)
      : notApplicable(`c03_action_family_share[${family}]`));
  }
  const semanticUniverse = new Set([
    actionIds.requirements, actionIds.explanation, actionIds.compare, actionIds.planGuide,
    ...PLAN_IDS.flatMap((plan) => [actionIds.details(plan), actionIds.choose(plan)]),
    ...ATTRIBUTE_IDS.map((attribute) => actionIds.row(attribute)),
    actionIds.previous, actionIds.next, actionIds.returnHub, actionIds.change, actionIds.confirm,
    actionIds.finish, actionIds.abandon,
  ]);
  for (const semanticAction of semanticUniverse) {
    const matching = actions.filter((record) => record.actionId === semanticAction);
    results.push(measure(`c03_semantic_action_count[${semanticAction}]`, matching.length, "observed", evidence(matching)));
    results.push(actions.length
      ? measure(`c03_semantic_action_share[${semanticAction}]`, matching.length / actions.length, "observed", evidence(actions), matching.length, actions.length)
      : notApplicable(`c03_semantic_action_share[${semanticAction}]`));
  }
  for (const family of ["details_open", "plan_select"] as const) {
    const familyActions = actions.filter((record) => payloadString(record, "actionFamily") === family);
    for (const plan of PLAN_IDS) {
      const matching = familyActions.filter((record) => planFromAction(record) === plan);
      results.push(measure(`c03_plan_target_count[${family},${plan}]`, matching.length, "observed", evidence(matching)));
      results.push(familyActions.length
        ? measure(`c03_plan_target_share[${family},${plan}]`, matching.length / familyActions.length, "observed", evidence(familyActions), matching.length, familyActions.length)
        : notApplicable(`c03_plan_target_share[${family},${plan}]`));
    }
  }
  return results;
}
