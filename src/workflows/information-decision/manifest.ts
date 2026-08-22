import type { MeasureDefinition, MeasureManifest, ObservationManifest } from "../core/types";
import { CORE_SYSTEM_EVENT_IDS } from "../core/observation";
import { INFORMATION_DECISION_ACTION_IDS } from "./actions";
import { INFORMATION_INFORMATION_IDS } from "./content";
import { domainForMeasure } from "../../lib/study/derived-measure-domain-contract";

export const INFORMATION_SYSTEM_EVENT_IDS = [
  "information.begin",
  "information.filter_changed",
  "information.filters_cleared",
  "information.shortlist_changed",
  "information.shortlist_opened",
  "information.shortlist_closed",
  "information.details_opened",
  "information.section_toggled",
  "information.navigation",
  "information.primary_selected",
  "information.primary_change_started",
  "information.backup_mode_started",
  "information.backup_selected",
  "information.backup_removed",
  "information.review_returned",
  "information.brief_toggled",
  "information.reservation_confirmed",
  "information.ending",
] as const;

export const informationDecisionObservationManifest: ObservationManifest = {
  stateIds: ["I-S0", "I-S1", "I-S2", "I-S4", "I-S5", "I-ST"],
  stateParameterIds: ["roomOrderVariant", "filters", "filteredRoomIds", "shortlist", "shortlistOpen", "primaryRoom", "backupRoom", "selectionMode", "reviewReturnAvailable", "searchOrigin", "currentRoom", "expandedSections", "meetingBriefOpen", "reservationStatus"],
  informationUnitIds: INFORMATION_INFORMATION_IDS,
  actionIds: [...INFORMATION_DECISION_ACTION_IDS],
  systemEventIds: [...CORE_SYSTEM_EVENT_IDS, ...INFORMATION_SYSTEM_EVENT_IDS],
  conditionVariantIds: ["R1", "R2", "R3", "R4", "R5", "R6", "R7"],
  goalSemantics: "Goal current iff a reservation has been confirmed with Juniper Room as the primary.",
  commitmentSemantics: "Primary and backup selections are provisional and reversible until Confirm reservation records the final reservation.",
  endingStatuses: ["successful_finish", "incomplete_finish", "explicit_abandonment", "administrative_action_limit", "human_time_limit", "technical_invalid_ending"],
};

const meta = {
  information: { behavioralFamily: "information acquisition", candidateFacetRelevance: ["information_processing"], evidenceStatus: "theory_supported_direct_trace_validation_weaker_than_learning_style", majorCompetingExplanations: ["risk", "confidence", "room_booking_familiarity", "perceived_sufficiency"] },
  breadth: { behavioralFamily: "information breadth", candidateFacetRelevance: ["information_processing"], evidenceStatus: "theory_supported", majorCompetingExplanations: ["task_strategy", "interface_salience", "working_memory"] },
  management: { behavioralFamily: "information management", candidateFacetRelevance: ["information_processing", "motivation"], evidenceStatus: "exploratory", majorCompetingExplanations: ["search_familiarity", "efficiency_preference", "filter_salience"] },
  shortlist: { behavioralFamily: "candidate management", candidateFacetRelevance: ["information_processing"], evidenceStatus: "exploratory", majorCompetingExplanations: ["memory_strategy", "interface_familiarity", "uncertainty"] },
  revision: { behavioralFamily: "reconsideration", candidateFacetRelevance: ["information_processing", "risk"], evidenceStatus: "theory_supported_candidate", majorCompetingExplanations: ["error_discovery", "uncertainty", "confidence"] },
  backup: { behavioralFamily: "contingency behavior", candidateFacetRelevance: ["risk", "information_processing"], evidenceStatus: "exploratory", majorCompetingExplanations: ["contingency_preference", "optional_feature_interpretation", "task_conscientiousness"] },
  outcome: { behavioralFamily: "global decision outcome", candidateFacetRelevance: ["multiple_facets"], evidenceStatus: "global_usability_outcome", majorCompetingExplanations: ["knowledge", "chance", "interface_difficulty"] },
};
const def = (id: string, valueType: string, description: string, interpretation: MeasureDefinition["interpretation"]): MeasureDefinition => ({ id, valueType, valueDomain: domainForMeasure(id, valueType, "information"), description, interpretation });

export const informationDecisionMeasureManifest: MeasureManifest = {
  definitions: [
    def("precommitment_relevant_coverage", "proportion", "Distinct relevant room-field pairs exposed before first primary divided by 35.", meta.information),
    def("precommitment_registered_coverage", "proportion", "Distinct registered room-field pairs exposed before first primary divided by 140.", meta.information),
    def("room_detail_breadth_preprimary", "proportion", "Distinct room detail pages entered before first primary divided by seven.", meta.breadth),
    def("detail_category_breadth_preprimary", "proportion", "Distinct non-Overview section types exposed before first primary divided by four.", meta.breadth),
    def("mean_nonoverview_depth_per_inspected_room", "ratio", "Distinct non-Overview room-section pairs divided by distinct rooms inspected.", meta.breadth),
    def("filter_breadth_preprimary", "proportion", "Distinct filters changed before first primary divided by five.", meta.management),
    def("shortlist_use", "binary", "Whether any room was shortlisted before first primary.", meta.shortlist),
    def("shortlist_breadth_preprimary", "proportion", "Distinct rooms shortlisted before first primary divided by seven.", meta.shortlist),
    def("first_primary_correctness", "binary", "Whether the first provisional primary was Juniper.", meta.revision),
    def("primary_commitment_revision", "binary", "Whether Change primary was invoked after first primary selection.", meta.revision),
    def("primary_change_realized", "binary", "Whether a primary-change episode selected a different primary before return/ending.", meta.revision),
    def("postcommitment_relevant_information_gain", "proportion", "New relevant room-field pairs after first primary divided by relevant pairs unexposed at first primary.", meta.information),
    def("postcommitment_registered_information_gain", "proportion", "New registered room-field pairs after first primary divided by registered pairs unexposed at first primary.", meta.information),
    def("primary_selection_diversity", "proportion", "Distinct rooms ever selected as primary divided by seven.", meta.revision),
    def("backup_uptake", "binary", "Whether a backup was selected after Reservation Review became available.", meta.backup),
    def("backup_search_room_breadth", "proportion", "Distinct non-primary room detail pages entered during backup mode divided by six.", meta.backup),
    def("backup_search_relevant_information_gain", "proportion", "New relevant room-field pairs during backup search divided by eligible unexposed non-primary relevant pairs at first backup entry.", meta.backup),
    def("backup_search_noncommit_return", "binary", "Whether backup search was entered and returned without selecting/replacing a backup.", meta.backup),
    def("backup_reconsideration", "binary", "Whether a selected backup was replaced or removed.", meta.backup),
    def("final_primary_correctness", "binary", "Whether confirmed primary is Juniper.", meta.outcome),
    def("final_backup_quality", "categorical", "Optimal/non-optimal/no-backup when confirmed primary is Juniper; N/A otherwise.", meta.outcome),
    def("task_outcome", "categorical", "Successful correct reservation, incorrect confirmed reservation, incomplete finish, abandonment, censoring, or technical invalidity.", meta.outcome),
  ],
};
