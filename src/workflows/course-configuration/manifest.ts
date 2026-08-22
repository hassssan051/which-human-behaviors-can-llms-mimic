import type { MeasureDefinition, MeasureManifest, ObservationManifest } from "../core/types";
import { CORE_SYSTEM_EVENT_IDS } from "../core/observation";
import { COURSE_ACTION_IDS } from "./actions";
import { COURSE_INFORMATION_IDS } from "./content";
import { domainForMeasure } from "../../lib/study/derived-measure-domain-contract";

export const COURSE_SYSTEM_EVENT_IDS = [
  "course.begin",
  "course.navigation",
  "course.display_toggled",
  "course.tour_started",
  "course.tour_progressed",
  "course.tour_closed",
  "course.setting_changed",
  "course.verification_failed",
  "course.verification_succeeded",
  "course.readiness_invalidated",
  "course.feedback_preparation_not_confirmed",
  "course.enrollment_review",
  "course.enrollment_confirmed",
  "course.ending",
] as const;

export const courseConfigurationObservationManifest: ObservationManifest = {
  stateIds: ["C-S0", "C-S1", "C-S2", "C-S2T-1", "C-S2T-2", "C-S2T-3", "C-S2T-4", "C-S2T-5", "C-S2T-6", "C-S3", "C-S4", "C-ST"],
  stateParameterIds: ["view", "groupBy", "completedCards", "dueDates", "cardSize", "labels", "sortOrder", "workspaceReady", "checkFeedback", "workshopFeedback", "enrollmentStatus", "tourStep", "displayOpen"],
  informationUnitIds: COURSE_INFORMATION_IDS,
  actionIds: [...COURSE_ACTION_IDS],
  systemEventIds: [...CORE_SYSTEM_EVENT_IDS, ...COURSE_SYSTEM_EVENT_IDS],
  conditionVariantIds: [],
  goalSemantics: "Goal current iff Project Boards Basics enrollment is confirmed while the Practice Board remains successfully verified.",
  commitmentSemantics: "Enrollment Review is reversible provisional progression; Confirm enrollment is the irreversible product commitment.",
  endingStatuses: ["successful_finish", "incomplete_finish", "explicit_abandonment", "administrative_action_limit", "human_time_limit", "technical_invalid_ending"],
};

const interpretation = {
  guidance: { behavioralFamily: "guidance/orientation", candidateFacetRelevance: ["learning_style"], evidenceStatus: "relatively_strong_gendermag_linked_interaction_evidence", majorCompetingExplanations: ["self_efficacy", "familiarity", "risk", "interface_difficulty"] },
  configuration: { behavioralFamily: "configuration breadth", candidateFacetRelevance: ["learning_style", "motivation"], evidenceStatus: "theory_supported", majorCompetingExplanations: ["curiosity", "misunderstanding", "prior_experience"] },
  reversal: { behavioralFamily: "reversible manipulation", candidateFacetRelevance: ["learning_style", "risk"], evidenceStatus: "theory_supported", majorCompetingExplanations: ["error_correction", "slips", "confusion"] },
  verification: { behavioralFamily: "verification", candidateFacetRelevance: ["learning_style", "risk", "self_efficacy"], evidenceStatus: "candidate_operationalization", majorCompetingExplanations: ["task_confidence", "memory", "interface_clarity", "requirement_interpretation"] },
  exploration: { behavioralFamily: "post-readiness behavior", candidateFacetRelevance: ["motivation", "learning_style"], evidenceStatus: "exploratory", majorCompetingExplanations: ["verification_uncertainty", "curiosity"] },
  commitment: { behavioralFamily: "commitment/reconsideration", candidateFacetRelevance: ["information_processing", "risk"], evidenceStatus: "exploratory", majorCompetingExplanations: ["accidental_selection", "confidence"] },
  outcome: { behavioralFamily: "global usability", candidateFacetRelevance: ["multiple_facets"], evidenceStatus: "global_usability_outcome", majorCompetingExplanations: ["experience", "difficulty", "chance"] },
};

function definition(id: string, valueType: string, description: string, meta: MeasureDefinition["interpretation"]): MeasureDefinition {
  return { id, valueType, valueDomain: domainForMeasure(id, valueType, "course"), description, interpretation: meta };
}

export const courseConfigurationMeasureManifest: MeasureManifest = {
  definitions: [
    definition("guidance_uptake", "binary", "Whether the Quick Tour was used after the board became available.", interpretation.guidance),
    definition("tour_coverage", "proportion", "Unique Quick Tour steps exposed divided by six.", interpretation.guidance),
    definition("first_guidance_timing", "categorical", "Timing of first Tour use relative to configuration, failed verification, and readiness.", interpretation.guidance),
    definition("setting_breadth", "proportion", "Distinct settings changed divided by seven.", interpretation.configuration),
    definition("required_setting_breadth", "proportion", "Distinct required settings changed divided by five.", interpretation.configuration),
    definition("unconstrained_setting_breadth", "proportion", "Distinct unconstrained settings changed divided by two.", interpretation.configuration),
    definition("broader_manipulation", "binary", "Whether any unconstrained setting was changed.", interpretation.configuration),
    definition("any_setting_reversal", "binary", "Whether any setting was returned to a previously held value.", interpretation.reversal),
    definition("reversal_breadth", "proportion", "Distinct reversed setting targets divided by distinct changed setting targets.", interpretation.reversal),
    definition("first_verification_stage", "proportion", "Required-match count immediately before first Check divided by five.", interpretation.verification),
    definition("verification_strategy", "categorical", "No verification, verification before full match, or first verification at full match.", interpretation.verification),
    definition("failed_verification_recovery_mode", "categorical", "Configuration/guidance behavior after first failed Check until the next Check or ending.", interpretation.verification),
    definition("post_readiness_exploration", "binary", "Non-required interaction after first readiness success and before first Enrollment Review.", interpretation.exploration),
    definition("readiness_invalidation", "binary", "Whether verified readiness was later invalidated by a required-setting change.", interpretation.exploration),
    definition("reverification_after_invalidation", "binary", "Whether readiness was restored by a later successful Check.", interpretation.verification),
    definition("premature_progression_attempts", "count", "Enroll attempts while readiness was false.", interpretation.commitment),
    definition("review_reconsideration", "binary", "Whether Back was used from Enrollment Review.", interpretation.commitment),
    definition("review_cycle_count", "count", "Number of distinct entries to Enrollment Review.", interpretation.commitment),
    definition("task_outcome", "categorical", "Successful finish, incomplete finish, explicit abandonment, administrative censoring, or technical invalidity.", interpretation.outcome),
  ],
};
