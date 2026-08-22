import { validateObservationSequence } from "../core/observation";
import type { JsonValue, RunContext, SemanticAction, SystemEvent, WorkflowModule } from "../core/types";
import { THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION, TROUBLESHOOTING_DERIVATION_VERSION } from "../core/versions";
import { getTroubleshootingRecoveryActions } from "./actions";
import { deriveTroubleshootingRecoveryAtomicCodes, deriveTroubleshootingRecoveryMeasures } from "./derive";
import { troubleshootingRecoveryFixtures } from "./fixtures";
import { troubleshootingMeasureManifest, troubleshootingObservationManifest } from "./manifest";
import { createTroubleshootingRecoveryPresentation } from "./presentation";
import { isPdfNamedWord } from "./content";
import {
  fileIsAddable,
  fileIsOpenable,
  generatedFileId,
  generatedSize,
  nextCopyName,
  nextExportName,
  type CreationOperation,
  type VirtualFileFormat,
} from "./data";
import {
  createTroubleshootingRecoveryInitialState,
  currentFile,
  virtualFile,
  type ExportFormatSelection,
  type TroubleshootingRecoveryState,
} from "./state";

const event = (id: string, family: SystemEvent["family"], payload: JsonValue = {}): SystemEvent => ({ id, family, payload });

function troubleshootingAvailableInformationIds(state: TroubleshootingRecoveryState, context: RunContext): string[] {
  const ids = new Set(createTroubleshootingRecoveryPresentation(state, context).exposedInformationIds);
  const actions = getTroubleshootingRecoveryActions(state).filter((action) => action.existsInState && action.exposed && action.enabled);
  const actionIds = new Set(actions.map((action) => action.id));
  if (actionIds.has("T_BEGIN")) ids.add("troubleshooting.failure.initial");
  if (actionIds.has("T_OPEN_DOCUMENT") || actionIds.has("T_BACK_DOCUMENT")) ids.add("troubleshooting.document.content");
  if (actionIds.has("T_VIEW_HELP")) ids.add("troubleshooting.help");
  if (actionIds.has("T_GO_MY_FILES")) ids.add("troubleshooting.my_files.list");
  if (actionIds.has("T_FILE_MENU")) ids.add("troubleshooting.file_menu");
  if (actionIds.has("T_DOCUMENT_DETAILS")) ids.add("troubleshooting.document_details");
  if (actionIds.has("T_RENAME")) ids.add("troubleshooting.rename_form");
  if (actionIds.has("T_EXPORT_OPEN")) ids.add("troubleshooting.export_dialog");
  if (actionIds.has("T_EXPORT_COMMIT") || actionIds.has("T_MAKE_COPY")) ids.add("troubleshooting.export_result");
  if (actionIds.has("T_VIEW_SHARED_HANDOUTS")) ids.add("troubleshooting.shared_handouts");
  if (actionIds.has("T_RETURN_ERROR")) {
    ids.add(state.lastErrorState === "T-S1" ? "troubleshooting.failure.initial" : isPdfNamedWord(currentFile(state)) ? "troubleshooting.failure.extension_mismatch" : "troubleshooting.failure.subsequent");
  }
  for (const action of actions.filter((action) => action.id === "T_ADD_FILE" && action.target)) {
    const file = virtualFile(state, action.target!);
    if (fileIsAddable(file)) ids.add("troubleshooting.success.added");
    else ids.add(isPdfNamedWord(file) ? "troubleshooting.failure.extension_mismatch" : "troubleshooting.failure.subsequent");
  }
  return [...ids];
}
const terminal = (state: TroubleshootingRecoveryState): TroubleshootingRecoveryState => ({
  ...state,
  stateId: "T-ST",
  workflowEnded: true,
  fileMenuOpen: false,
  detailsOpen: false,
  helpOpen: false,
  exportFormat: "none",
});

function renameValue(action: SemanticAction): string {
  const payload = action.payload;
  if (typeof payload === "string") return payload.trim();
  if (payload !== null && !Array.isArray(payload) && typeof payload === "object") {
    const candidate = payload.name;
    if (typeof candidate === "string") return candidate.trim();
  }
  if (typeof action.after === "string") return action.after.trim();
  return "";
}

function exportSelection(action: SemanticAction): ExportFormatSelection {
  if (action.target === "pdf" || action.target === "word" || action.target === "text") return action.target;
  throw new Error("Export selection must target PDF, Word, or Plain text");
}

function exportActualFormat(selection: Exclude<ExportFormatSelection, "none">): VirtualFileFormat {
  if (selection === "pdf") return "pdf";
  if (selection === "text") return "plain_text";
  return "word_document";
}

function exportOperation(selection: Exclude<ExportFormatSelection, "none">): CreationOperation {
  if (selection === "pdf") return "export_pdf";
  if (selection === "text") return "export_text";
  return "export_word";
}

export const troubleshootingRecoveryModule: WorkflowModule<TroubleshootingRecoveryState, SemanticAction> = {
  metadata: {
    id: "troubleshooting_recovery",
    title: "Troubleshooting / Recovery",
    workflowVersion: "troubleshooting-recovery-1.1.0",
    observationSchemaVersion: THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION,
    derivationVersion: TROUBLESHOOTING_DERIVATION_VERSION,
    representationVersion: "troubleshooting-view-1.1.0",
    rendererId: "troubleshooting_recovery",
    implementationStatus: "conformance_ready",
    humanTimeLimit: null,
    actionLimit: null,
  },
  observationManifest: troubleshootingObservationManifest,
  measureManifest: troubleshootingMeasureManifest,
  createInitialState: createTroubleshootingRecoveryInitialState,
  createPresentation: createTroubleshootingRecoveryPresentation,
  getAvailableInformationIds: troubleshootingAvailableInformationIds,
  getAvailableActions: getTroubleshootingRecoveryActions,
  transition({ state, action }) {
    switch (action.id) {
      case "T_BEGIN":
        if (state.stateId !== "T-S0") throw new Error("Begin is only available from the Troubleshooting task brief");
        return {
          state: { ...state, stateId: "T-S1", lastErrorState: "T-S1" },
          systemEvents: [event("troubleshooting.standardized_failure_presented", "feedback_shown", { fileId: state.sourceFileId })],
          endingStatus: null,
        };

      case "T_OPEN_DOCUMENT": {
        if (!["T-S1", "T-S2", "T-S6", "T-S7"].includes(state.stateId)) throw new Error("Open document is unavailable in the current state");
        const fileId = action.target ?? (state.stateId === "T-S7" ? state.sourceFileId : state.currentFileId);
        const file = virtualFile(state, fileId);
        if (!fileIsOpenable(file)) throw new Error("Only Word-format files can be opened in this workflow");
        return {
          state: { ...state, stateId: "T-S3", currentFileId: file.id, fileMenuOpen: false, detailsOpen: false, helpOpen: false, exportFormat: "none" },
          systemEvents: [event("troubleshooting.file_opened", "information_exposed", { fileId: file.id })],
          endingStatus: null,
        };
      }

      case "T_VIEW_HELP":
        if (!["T-S1", "T-S6"].includes(state.stateId)) throw new Error("Upload help is unavailable in the current state");
        return {
          state: { ...state, stateId: "T-S7", helpOpen: true, lastErrorState: state.stateId as "T-S1" | "T-S6" },
          systemEvents: [event("troubleshooting.help_opened", "information_exposed", {})],
          endingStatus: null,
        };

      case "T_GO_MY_FILES":
        if (!["T-S1", "T-S3", "T-S5", "T-S6", "T-S7"].includes(state.stateId)) throw new Error("Go to My Files is unavailable in the current state");
        return {
          state: { ...state, stateId: "T-S2", fileMenuOpen: false, detailsOpen: false, helpOpen: false, exportFormat: "none" },
          systemEvents: [event("troubleshooting.my_files_opened", "information_exposed", { fileCount: state.virtualFiles.length })],
          endingStatus: null,
        };

      case "T_RETURN_PROJECT_FILES":
        if (state.stateId !== "T-S2" || state.goalAchieved) throw new Error("Return to Project Files is unavailable");
        return {
          state: { ...state, stateId: "T-S1", currentFileId: state.sourceFileId, lastErrorState: "T-S1" },
          systemEvents: [event("troubleshooting.standardized_failure_presented", "feedback_shown", { return: true })],
          endingStatus: null,
        };

      case "T_ADD_FILE": {
        if (state.stateId !== "T-S2" || !action.target) throw new Error("Add to Shared Handouts is only available from My Files");
        const file = virtualFile(state, action.target);
        if (fileIsAddable(file)) {
          return {
            state: { ...state, stateId: "T-S8", currentFileId: file.id, sharedHandoutFileId: file.id, goalAchieved: true },
            systemEvents: [
              event("troubleshooting.add_succeeded", "commitment_recorded", { fileId: file.id }),
              event("troubleshooting.goal_achieved", "goal_achieved", { fileId: file.id }),
            ],
            endingStatus: null,
          };
        }
        return {
          state: { ...state, stateId: "T-S6", currentFileId: file.id, lastErrorState: "T-S6", helpOpen: false },
          systemEvents: [event("troubleshooting.add_rejected", "action_rejected", { fileId: file.id, displayName: file.displayName, actualFormat: file.actualFormat })],
          endingStatus: null,
        };
      }

      case "T_FILE_MENU":
        if (state.stateId !== "T-S3") throw new Error("File menu is only available in the document view");
        return { state: { ...state, stateId: "T-S3F", fileMenuOpen: true }, systemEvents: [event("troubleshooting.file_menu_opened", "information_exposed", {})], endingStatus: null };

      case "T_CLOSE_FILE_MENU":
        if (state.stateId !== "T-S3F") throw new Error("Close menu is unavailable");
        return { state: { ...state, stateId: "T-S3", fileMenuOpen: false }, systemEvents: [], endingStatus: null };

      case "T_DOCUMENT_DETAILS":
        if (state.stateId !== "T-S3F") throw new Error("Document details are unavailable");
        return { state: { ...state, stateId: "T-S3D", fileMenuOpen: false, detailsOpen: true }, systemEvents: [event("troubleshooting.details_opened", "information_exposed", { fileId: state.currentFileId })], endingStatus: null };

      case "T_CLOSE_DETAILS":
        if (state.stateId !== "T-S3D") throw new Error("Close details is unavailable");
        return { state: { ...state, stateId: "T-S3", detailsOpen: false }, systemEvents: [], endingStatus: null };

      case "T_RENAME":
        if (state.stateId !== "T-S3F") throw new Error("Rename is unavailable");
        return { state: { ...state, stateId: "T-S3R", fileMenuOpen: false }, systemEvents: [event("troubleshooting.rename_opened", "information_exposed", { fileId: state.currentFileId })], endingStatus: null };

      case "T_RENAME_SAVE": {
        if (state.stateId !== "T-S3R") throw new Error("Rename Save is unavailable");
        const name = renameValue(action);
        if (!name) throw new Error("Filename must be non-empty");
        const file = currentFile(state);
        const nextFiles = state.virtualFiles.map((candidate) => candidate.id === file.id ? { ...candidate, displayName: name } : candidate);
        return {
          state: { ...state, stateId: "T-S3", virtualFiles: nextFiles },
          systemEvents: [event("troubleshooting.file_renamed", "substantive_state_changed", { fileId: file.id, before: file.displayName, after: name, actualFormat: file.actualFormat })],
          endingStatus: null,
        };
      }

      case "T_RENAME_CANCEL":
        if (state.stateId !== "T-S3R") throw new Error("Rename Cancel is unavailable");
        return { state: { ...state, stateId: "T-S3" }, systemEvents: [], endingStatus: null };

      case "T_MAKE_COPY": {
        if (state.stateId !== "T-S3F") throw new Error("Make a copy is unavailable");
        const source = currentFile(state);
        if (!fileIsOpenable(source)) throw new Error("Only Word-format files can be copied here");
        const file = {
          id: generatedFileId(state.virtualFiles, "copy"),
          displayName: nextCopyName(state.virtualFiles),
          actualFormat: "word_document" as const,
          sizeMb: 2.1,
          parentFileId: source.id,
          creationOperation: "copy" as const,
          contentVersion: source.contentVersion,
        };
        return {
          state: { ...state, stateId: "T-S5", virtualFiles: [...state.virtualFiles, file], fileMenuOpen: false, lastGeneratedFileId: file.id },
          systemEvents: [event("troubleshooting.copy_created", "object_created", { fileId: file.id, parentFileId: source.id, displayName: file.displayName })],
          endingStatus: null,
        };
      }

      case "T_EXPORT_OPEN":
        if (state.stateId !== "T-S3F") throw new Error("Export is unavailable");
        return { state: { ...state, stateId: "T-S4", fileMenuOpen: false, exportFormat: "none" }, systemEvents: [event("troubleshooting.export_dialog_opened", "information_exposed", { fileId: state.currentFileId })], endingStatus: null };

      case "T_EXPORT_SELECT": {
        if (state.stateId !== "T-S4") throw new Error("Export format selection is unavailable");
        const selected = exportSelection(action);
        return { state: { ...state, exportFormat: selected }, systemEvents: [event("troubleshooting.export_format_selected", "substantive_state_changed", { selection: selected })], endingStatus: null };
      }

      case "T_EXPORT_CANCEL":
        if (state.stateId !== "T-S4") throw new Error("Export Cancel is unavailable");
        return { state: { ...state, stateId: "T-S3", exportFormat: "none" }, systemEvents: [], endingStatus: null };

      case "T_EXPORT_COMMIT": {
        if (state.stateId !== "T-S4" || state.exportFormat === "none") throw new Error("Select an export format first");
        const source = currentFile(state);
        const selected = state.exportFormat;
        const actualFormat = exportActualFormat(selected);
        const operation = exportOperation(selected);
        const file = {
          id: generatedFileId(state.virtualFiles, operation),
          displayName: nextExportName(state.virtualFiles, actualFormat),
          actualFormat,
          sizeMb: generatedSize(actualFormat),
          parentFileId: source.id,
          creationOperation: operation,
          contentVersion: source.contentVersion,
        };
        return {
          state: { ...state, stateId: "T-S5", virtualFiles: [...state.virtualFiles, file], exportFormat: "none", lastGeneratedFileId: file.id },
          systemEvents: [event("troubleshooting.export_created", "object_created", { fileId: file.id, parentFileId: source.id, displayName: file.displayName, actualFormat })],
          endingStatus: null,
        };
      }

      case "T_BACK_DOCUMENT":
        if (state.stateId !== "T-S5") throw new Error("Back to document is unavailable");
        return { state: { ...state, stateId: "T-S3", lastGeneratedFileId: state.lastGeneratedFileId }, systemEvents: [event("troubleshooting.file_opened", "information_exposed", { fileId: state.currentFileId, return: true })], endingStatus: null };

      case "T_RETURN_ERROR":
        if (state.stateId !== "T-S7") throw new Error("Return to upload error is unavailable");
        return {
          state: { ...state, stateId: state.lastErrorState, helpOpen: false },
          systemEvents: [event(state.lastErrorState === "T-S1" ? "troubleshooting.standardized_failure_presented" : "troubleshooting.failure_redisplayed", "feedback_shown", { return: true, fileId: state.currentFileId })],
          endingStatus: null,
        };

      case "T_VIEW_SHARED_HANDOUTS":
        if (state.stateId !== "T-S8" || !state.sharedHandoutFileId) throw new Error("Shared Handouts is unavailable before success");
        return { state: { ...state, stateId: "T-S9" }, systemEvents: [event("troubleshooting.shared_handouts_opened", "information_exposed", { fileId: state.sharedHandoutFileId })], endingStatus: null };

      case "T_FINISH": {
        if (state.stateId === "T-S0" || state.stateId === "T-ST") throw new Error("Finish is unavailable in the current state");
        const status = state.goalAchieved ? "successful_finish" : "incomplete_finish";
        return { state: terminal(state), systemEvents: [event("troubleshooting.workflow_ended", "ending_recorded", { kind: status })], endingStatus: status };
      }

      case "T_ABANDON":
        if (state.stateId === "T-S0" || state.goalAchieved || state.stateId === "T-ST") throw new Error("Cannot complete is unavailable in the current state");
        return { state: terminal(state), systemEvents: [event("troubleshooting.workflow_ended", "ending_recorded", { kind: "explicit_abandonment" })], endingStatus: "explicit_abandonment" };

      default:
        throw new Error(`Unknown Troubleshooting action: ${action.id}`);
    }
  },
  getResearchStatus(state) {
    return {
      goalCurrent: state.goalAchieved && state.sharedHandoutFileId !== null,
      commitmentState: state.sharedHandoutFileId ? { stage: "final", fileId: state.sharedHandoutFileId } : null,
    };
  },
  deriveAtomicCodes: deriveTroubleshootingRecoveryAtomicCodes,
  deriveMeasures: deriveTroubleshootingRecoveryMeasures,
  validateTrace(trace) {
    const errors = validateObservationSequence(trace);
    for (const record of trace) {
      const before = record.stateBeforeParameters as unknown as TroubleshootingRecoveryState;
      if (record.qualityStatus !== "technical_invalid") {
        const ids = before.virtualFiles.map((file) => file.id);
        if (new Set(ids).size !== ids.length) errors.push("Virtual file IDs are not unique");
        for (const file of before.virtualFiles) {
          if (!file.id || !file.displayName || !file.actualFormat || !file.creationOperation || !file.contentVersion) errors.push("Virtual-file provenance is incomplete");
          if (file.creationOperation !== "source" && !file.parentFileId) errors.push(`Generated file ${file.id} lacks parent provenance`);
          if (file.parentFileId && !before.virtualFiles.some((candidate) => candidate.id === file.parentFileId)) errors.push(`Generated file ${file.id} references a missing parent`);
        }
      }
    }
    return { valid: errors.length === 0, errors };
  },
  referenceFixtures: troubleshootingRecoveryFixtures,
};
