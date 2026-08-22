import type { JsonPrimitive, MeasureValueDomain, MeasureValueStatus } from "../../workflows/core/types";

type WorkflowContract = "course" | "information" | "troubleshooting";
type NonValidStatus = Exclude<MeasureValueStatus, "valid">;
const categorical: Record<string, JsonPrimitive[]> = {
  first_guidance_timing: ["before_any_setting_change", "after_readiness", "after_failed_check", "after_setting_change_before_failed_check", "never_used"],
  verification_strategy: ["no_verification", "verification_before_full_match", "first_verification_at_full_match"],
  failed_verification_recovery_mode: ["configuration_only", "guidance_only", "configuration_and_guidance", "neither"],
  recovery_sequence_class: ["no_pdf_created", "pdf_created_not_added", "incorrect_hypothesis_then_success", "help_then_success", "direct_pdf_success"],
  final_backup_quality: ["optimal", "non_optimal", "no_backup"],
  first_recovery_response: ["help", "open_document", "go_my_files"],
};
const denominators: Record<string, number> = {
  tour_coverage: 6, setting_breadth: 7, required_setting_breadth: 5, unconstrained_setting_breadth: 2,
  first_verification_stage: 5, precommitment_relevant_coverage: 35, precommitment_registered_coverage: 140,
  room_detail_breadth_preprimary: 7, detail_category_breadth_preprimary: 4, filter_breadth_preprimary: 5,
  shortlist_breadth_preprimary: 7, primary_selection_diversity: 7, backup_search_room_breadth: 6,
  strategy_breadth_normalized: 8,
};
const booleanValuedMeasures = new Set(["reverification_after_invalidation", "first_primary_correctness", "final_primary_correctness"]);
const NOT_APPLICABLE: Record<WorkflowContract, readonly string[]> = {
  course: ["guidance_uptake", "tour_coverage", "first_guidance_timing", "setting_breadth", "required_setting_breadth", "unconstrained_setting_breadth", "broader_manipulation", "any_setting_reversal", "reversal_breadth", "first_verification_stage", "verification_strategy", "failed_verification_recovery_mode", "post_readiness_exploration", "readiness_invalidation", "reverification_after_invalidation"],
  information: ["precommitment_relevant_coverage", "precommitment_registered_coverage", "room_detail_breadth_preprimary", "detail_category_breadth_preprimary", "mean_nonoverview_depth_per_inspected_room", "filter_breadth_preprimary", "shortlist_use", "shortlist_breadth_preprimary", "first_primary_correctness", "primary_commitment_revision", "primary_change_realized", "postcommitment_relevant_information_gain", "postcommitment_registered_information_gain", "backup_uptake", "backup_search_room_breadth", "backup_search_relevant_information_gain", "backup_search_noncommit_return", "backup_reconsideration", "final_primary_correctness", "final_backup_quality"],
  troubleshooting: ["first_recovery_response", "help_before_action"],
};
const CENSORED: Record<WorkflowContract, readonly string[]> = {
  course: ["reverification_after_invalidation"],
  information: ["primary_change_realized"],
  troubleshooting: ["first_recovery_response", "help_before_action", "recovery_sequence_class"],
};

export const FROZEN_DERIVED_IDS = {
  course: ["guidance_uptake", "tour_coverage", "first_guidance_timing", "setting_breadth", "required_setting_breadth", "unconstrained_setting_breadth", "broader_manipulation", "any_setting_reversal", "reversal_breadth", "first_verification_stage", "verification_strategy", "failed_verification_recovery_mode", "post_readiness_exploration", "readiness_invalidation", "reverification_after_invalidation", "premature_progression_attempts", "review_reconsideration", "review_cycle_count", "task_outcome"],
  information: ["precommitment_relevant_coverage", "precommitment_registered_coverage", "room_detail_breadth_preprimary", "detail_category_breadth_preprimary", "mean_nonoverview_depth_per_inspected_room", "filter_breadth_preprimary", "shortlist_use", "shortlist_breadth_preprimary", "first_primary_correctness", "primary_commitment_revision", "primary_change_realized", "postcommitment_relevant_information_gain", "postcommitment_registered_information_gain", "primary_selection_diversity", "backup_uptake", "backup_search_room_breadth", "backup_search_relevant_information_gain", "backup_search_noncommit_return", "backup_reconsideration", "final_primary_correctness", "final_backup_quality", "task_outcome"],
  troubleshooting: ["first_recovery_response", "help_before_action", "diagnostic_inspection", "ineffective_transformation_count", "failed_add_count", "unchanged_retry_behavior", "incorrect_extension_hypothesis", "corrective_export_reached", "recovery_success", "strategy_breadth_normalized", "strategy_switching", "strategy_repetition", "recovery_sequence_class", "task_outcome"],
} as const;

/** The permanent frozen v1.6 machine-readable domain contract. */
export function allowedNonValidStatuses(id: string, workflow: WorkflowContract): NonValidStatus[] {
  // v1.6 trace-global missing applies everywhere. Technical invalidity applies
  // to every behavioral measure, but task outcome records it as a valid value.
  const statuses: NonValidStatus[] = [];
  if (NOT_APPLICABLE[workflow].includes(id)) statuses.push("not_applicable");
  if (CENSORED[workflow].includes(id)) statuses.push("censored");
  if (id !== "task_outcome") statuses.push("technical_invalid");
  statuses.push("missing");
  return statuses;
}

export function domainForMeasure(id: string, valueType: string, workflow: WorkflowContract): MeasureValueDomain {
  if (!(FROZEN_DERIVED_IDS[workflow] as readonly string[]).includes(id)) throw new Error(`Undeclared frozen measure: ${workflow}.${id}`);
  const statuses = allowedNonValidStatuses(id, workflow);
  if (id === "task_outcome") return {
    validValues: workflow === "information"
      ? ["successful_correct_reservation", "incorrect_confirmed_reservation", "incomplete_finish", "explicit_abandonment", "administrative_censoring", "technical_invalid"]
      : ["successful_finish", "incomplete_finish", "explicit_abandonment", "administrative_censoring", "technical_invalid"],
    allowedNonValidStatuses: statuses,
  };
  if (categorical[id]) return { validValues: categorical[id], allowedNonValidStatuses: statuses };
  if (valueType === "binary") return { validValues: booleanValuedMeasures.has(id) ? [true, false] : [0, 1], allowedNonValidStatuses: statuses };
  if (valueType === "binary/status") return { validValues: [true, false], allowedNonValidStatuses: statuses };
  if (valueType === "count" || valueType === "integer") return { minimum: 0, allowedNonValidStatuses: statuses };
  if (valueType === "proportion") return { minimum: 0, maximum: 1, denominator: denominators[id], allowedNonValidStatuses: statuses };
  if (valueType === "ratio") return { minimum: 0, maximum: 4, allowedNonValidStatuses: statuses };
  throw new Error(`No frozen domain declared for ${id} (${valueType})`);
}
