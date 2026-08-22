import type { MeasureDefinition, MeasureManifest, ObservationManifest } from "../core/types";
import { CORE_SYSTEM_EVENT_IDS } from "../core/observation";
import { TROUBLESHOOTING_RECOVERY_ACTION_IDS } from "./actions";
import { TROUBLESHOOTING_INFORMATION_IDS } from "./content";
import { domainForMeasure } from "../../lib/study/derived-measure-domain-contract";

export const TROUBLESHOOTING_SYSTEM_EVENT_IDS = [
  ...CORE_SYSTEM_EVENT_IDS,
  "troubleshooting.standardized_failure_presented",
  "troubleshooting.file_opened",
  "troubleshooting.help_opened",
  "troubleshooting.my_files_opened",
  "troubleshooting.file_menu_opened",
  "troubleshooting.details_opened",
  "troubleshooting.rename_opened",
  "troubleshooting.file_renamed",
  "troubleshooting.copy_created",
  "troubleshooting.export_dialog_opened",
  "troubleshooting.export_format_selected",
  "troubleshooting.export_created",
  "troubleshooting.add_rejected",
  "troubleshooting.failure_redisplayed",
  "troubleshooting.add_succeeded",
  "troubleshooting.goal_achieved",
  "troubleshooting.shared_handouts_opened",
  "troubleshooting.workflow_ended",
] as const;

export const troubleshootingObservationManifest: ObservationManifest = {
  stateIds: ["T-S0", "T-S1", "T-S2", "T-S3", "T-S3F", "T-S3D", "T-S3R", "T-S4", "T-S5", "T-S6", "T-S7", "T-S8", "T-S9", "T-ST"],
  stateParameterIds: ["sourceFileId", "virtualFiles", "currentFileId", "fileMenuOpen", "detailsOpen", "helpOpen", "exportFormat", "sharedHandoutFileId", "goalAchieved", "workflowEnded", "lastErrorState", "lastGeneratedFileId"],
  informationUnitIds: [...TROUBLESHOOTING_INFORMATION_IDS],
  actionIds: [...TROUBLESHOOTING_RECOVERY_ACTION_IDS],
  systemEventIds: [...TROUBLESHOOTING_SYSTEM_EVENT_IDS],
  conditionVariantIds: [],
  goalSemantics: "Goal current iff a valid PDF has been successfully added to Shared Handouts.",
  commitmentSemantics: "The successful PDF add is the irreversible task commitment; generated files and transformations remain recoverable beforehand.",
  endingStatuses: ["successful_finish", "incomplete_finish", "explicit_abandonment", "administrative_action_limit", "human_time_limit", "technical_invalid_ending"],
};

const definition = (
  id: string,
  valueType: string,
  description: string,
  behavioralFamily: string,
  candidateFacetRelevance: string[],
  evidenceStatus: string,
  majorCompetingExplanations: string[],
): MeasureDefinition => ({ id, valueType, valueDomain: domainForMeasure(id, valueType, "troubleshooting"), description, interpretation: { behavioralFamily, candidateFacetRelevance, evidenceStatus, majorCompetingExplanations } });

export const troubleshootingMeasureManifest: MeasureManifest = {
  definitions: [
    definition("first_recovery_response", "categorical", "First product action after the standardized failure.", "initial recovery orientation", ["self-efficacy", "learning style", "risk"], "Theory-supported, not facet-specific", ["prior experience", "interface familiarity", "immediate salience"]),
    definition("help_before_action", "binary/status", "Whether help preceded the first transformation.", "guidance timing", ["learning style", "self-efficacy"], "Theory-supported", ["risk", "experience", "perceived difficulty"]),
    definition("diagnostic_inspection", "binary", "Whether document inspection occurred before the first transformation.", "information seeking", ["self-efficacy", "learning style"], "Theory-supported candidate", ["experience", "immediate salience"]),
    definition("ineffective_transformation_count", "integer", "Rename/copy/wrong-format export transformation count.", "recovery attempts", ["self-efficacy", "learning style"], "Theory-supported candidate", ["file-format knowledge", "misunderstanding"]),
    definition("failed_add_count", "integer", "Number of rejected add attempts.", "recovery attempts", ["self-efficacy", "learning style"], "Descriptive", ["file-format knowledge", "misunderstanding"]),
    definition("unchanged_retry_behavior", "binary", "Whether an unchanged previously rejected file state was retried.", "recovery persistence/repetition", ["self-efficacy", "learning style"], "Exploratory", ["misunderstanding", "habit", "accidental repeat"]),
    definition("incorrect_extension_hypothesis", "binary", "Whether a renamed-.pdf Word file was attempted.", "recovery hypothesis", ["self-efficacy", "learning style"], "Theory-supported candidate", ["file-format knowledge", "misunderstanding"]),
    definition("corrective_export_reached", "binary", "Whether an in-app PDF export was created.", "recovery progress", ["self-efficacy", "learning style"], "Descriptive", ["experience"]),
    definition("recovery_success", "binary", "Whether a PDF was successfully added.", "global recovery outcome", ["multiple facets"], "Global usability outcome", ["experience", "chance", "interface difficulty"]),
    definition("strategy_breadth_normalized", "proportion", "Distinct qualifying strategy families divided by eight.", "recovery strategy breadth", ["self-efficacy", "learning style"], "Theory-supported candidate", ["experience", "search skill", "task difficulty"]),
    definition("strategy_switching", "integer", "Adjacent strategy-family changes.", "recovery strategy dynamics", ["self-efficacy", "learning style"], "Theory-supported candidate", ["experience", "search skill", "task difficulty"]),
    definition("strategy_repetition", "integer", "Adjacent repetitions of the same strategy family.", "recovery strategy dynamics", ["self-efficacy", "learning style"], "Exploratory", ["misunderstanding", "habit"]),
    definition("recovery_sequence_class", "categorical/status", "Outcome-first recovery topology class.", "recovery topology", ["self-efficacy", "learning style"], "Theory-supported candidate", ["experience", "file-format knowledge"]),
    definition("task_outcome", "categorical", "Frozen global workflow ending/outcome category.", "global usability", ["multiple facets"], "Global usability outcome", ["experience", "chance", "interface difficulty"]),
  ],
};
