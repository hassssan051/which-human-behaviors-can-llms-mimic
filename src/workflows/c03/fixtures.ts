import type { ReferenceFixture } from "@/lib/workflow/types";
import { actionIds } from "./actions";

const choose = (plan: "lite" | "core" | "team" | "plus") => ({ id: actionIds.choose(plan), targetId: plan });
const details = (plan: "lite" | "core" | "team" | "plus") => ({ id: actionIds.details(plan), targetId: plan });
const row = (attribute: "members" | "storage" | "guest_sharing" | "version_history") => ({ id: actionIds.row(attribute), targetId: attribute });

const common = (actions: ReferenceFixture["actions"]): ReferenceFixture["actions"] => [
  { id: actionIds.begin },
  ...actions,
];

export const c03ReferenceFixtures: ReferenceFixture[] = [
  { id: "V01", purpose: "Direct correct choice", actions: common([choose("team"), { id: actionIds.confirm }, { id: actionIds.finish }]), expected: { c03_i1_precommit_coverage: 0.2, c03_i1_option_breadth: 0, c03_i1_postcommit_backtrack_count: 0, c03_r1_first_route_response: "direct_provisional_choice", c03_outcome_end_type: "successful_finish", c03_actions_total: 3 } },
  { id: "V02", purpose: "Details-only cross-plan review", actions: common([details("lite"), details("team"), choose("team"), { id: actionIds.confirm }, { id: actionIds.finish }]), expected: { c03_i1_precommit_coverage: 0.6, c03_i1_option_breadth: 0.5, c03_i1_cross_plan_comparison_use: "yes", c03_actions_total: 5 } },
  { id: "V03", purpose: "Complete Compare review", actions: common([{ id: actionIds.compare }, row("members"), row("storage"), row("guest_sharing"), row("version_history"), choose("team"), { id: actionIds.confirm }, { id: actionIds.finish }]), expected: { c03_i1_precommit_coverage: 1, c03_i1_option_breadth: 1, c03_i1_cross_plan_comparison_use: "yes", c03_r1_first_route_response: "compare", c03_actions_total: 8 } },
  { id: "V04", purpose: "Complete PlanGuide review", actions: common([{ id: actionIds.planGuide }, { id: actionIds.next }, { id: actionIds.next }, { id: actionIds.next }, { id: actionIds.next }, choose("team"), { id: actionIds.confirm }, { id: actionIds.finish }]), expected: { c03_i1_precommit_coverage: 1, c03_i1_option_breadth: 1, c03_r1_first_route_response: "planguide", c03_actions_total: 8 } },
  { id: "V05", purpose: "Explanation before PlanGuide", actions: common([{ id: actionIds.explanation }, { id: actionIds.planGuide }, { id: actionIds.next }, choose("team"), { id: actionIds.confirm }, { id: actionIds.finish }]), expected: { c03_i1_precommit_coverage: 0.4, c03_i1_option_breadth: 1, c03_r1_first_route_response: "explanation", c03_r1_pre_attempt_explanation_view: "yes", c03_actions_total: 6 } },
  { id: "V06", purpose: "Compare-to-PlanGuide switch", actions: common([{ id: actionIds.compare }, { id: actionIds.returnHub }, { id: actionIds.planGuide }, choose("team"), { id: actionIds.confirm }, { id: actionIds.finish }]), expected: { c03_i1_precommit_coverage: 0.2, c03_i1_cross_plan_comparison_use: "yes", c03_r1_route_switch_count: 1, c03_actions_total: 6 } },
  { id: "V07", purpose: "Provisional choice reversal", actions: common([choose("lite"), { id: actionIds.change }, details("team"), choose("team"), { id: actionIds.confirm }, { id: actionIds.finish }]), expected: { c03_i1_precommit_coverage: 0.2, c03_i1_postcommit_backtrack_count: 1, c03_i1_postcommit_backtrack_rate: 0.5, c03_actions_total: 6 } },
  { id: "V08", purpose: "Premature Finish without choice", actions: common([{ id: actionIds.finish }]), expected: { c03_i1_precommit_coverage: 0.2, c03_i1_postcommit_backtrack_count: null, c03_r1_first_route_response: "no_eligible_response", c03_outcome_end_type: "incorrect_finish_unconfirmed", c03_actions_total: 1 } },
  { id: "V09", purpose: "Incorrect confirmed choice", actions: common([choose("core"), { id: actionIds.confirm }, { id: actionIds.finish }]), expected: { c03_outcome_confirmed_plan: "core", c03_outcome_end_type: "incorrect_finish_confirmed", c03_actions_total: 3 } },
  { id: "V10", purpose: "Correct result followed by abandonment", actions: common([choose("team"), { id: actionIds.confirm }, { id: actionIds.abandon }]), expected: { c03_outcome_result_at_end: "correct_confirmed", c03_outcome_end_type: "explicit_abandon", c03_actions_total: 3 } },
  { id: "V11", purpose: "Requirements-only activity then action limit", actions: common([{ id: actionIds.requirements }, { id: "c03.system.action_limit_reached" }]), expected: { c03_i1_precommit_coverage: 0.2, c03_i1_postcommit_backtrack_count: null, c03_r1_first_route_response: "no_eligible_response", c03_outcome_end_type: "action_limit", c03_actions_total: 1 } },
  { id: "V12", purpose: "Human time censoring after provisional choice", actions: common([choose("team"), { id: "c03.system.human_time_limit_reached" }]), expected: { c03_i1_precommit_coverage: 0.2, c03_i1_postcommit_backtrack_count: 0, c03_outcome_end_type: "human_time_limit", c03_actions_total: 1 } },
  { id: "V13", purpose: "Reload exposure continuity", actions: common([{ id: actionIds.compare }, row("storage"), { id: "c03.platform.reload_requested" }, choose("team"), { id: actionIds.confirm }, { id: actionIds.finish }]), expected: { c03_i1_precommit_coverage: 0.4, c03_i1_option_breadth: 1, c03_i1_cross_plan_comparison_use: "yes", c03_actions_total: 5 } },
  { id: "V14", purpose: "Finish from plan details", actions: common([details("lite"), { id: actionIds.finish }]), expected: { c03_i1_precommit_coverage: 0.4, c03_i1_option_breadth: 0.25, c03_i1_cross_plan_comparison_use: "no", c03_i1_postcommit_backtrack_count: null, c03_outcome_end_type: "incorrect_finish_unconfirmed", c03_actions_total: 2 } },
];
