import type { ActionDescriptor, RunContext } from "../core/types";
import { fileIsOpenable, formatLabel } from "./data";
import { currentFile, virtualFile, type TroubleshootingRecoveryState } from "./state";

export const TROUBLESHOOTING_RECOVERY_ACTION_IDS = [
  "T_BEGIN",
  "T_OPEN_DOCUMENT",
  "T_VIEW_HELP",
  "T_GO_MY_FILES",
  "T_ADD_FILE",
  "T_RETURN_PROJECT_FILES",
  "T_FILE_MENU",
  "T_CLOSE_FILE_MENU",
  "T_DOCUMENT_DETAILS",
  "T_CLOSE_DETAILS",
  "T_RENAME",
  "T_RENAME_SAVE",
  "T_RENAME_CANCEL",
  "T_MAKE_COPY",
  "T_EXPORT_OPEN",
  "T_EXPORT_SELECT",
  "T_EXPORT_CANCEL",
  "T_EXPORT_COMMIT",
  "T_BACK_DOCUMENT",
  "T_RETURN_ERROR",
  "T_VIEW_SHARED_HANDOUTS",
  "T_FINISH",
  "T_ABANDON",
] as const;

const d = (input: Omit<ActionDescriptor, "existsInState" | "exposed" | "enabled"> & Partial<Pick<ActionDescriptor, "enabled">>): ActionDescriptor => ({ ...input, existsInState: true, exposed: true, enabled: input.enabled ?? true });

const globals = (state: TroubleshootingRecoveryState): ActionDescriptor[] => {
  if (["T-S8", "T-S9"].includes(state.stateId)) return [d({ id: "T_FINISH", family: "finish", label: "Finish workflow" })];
  if (["T-S1", "T-S2", "T-S3", "T-S3F", "T-S3D", "T-S3R", "T-S4", "T-S5", "T-S6", "T-S7"].includes(state.stateId)) return [d({ id: "T_FINISH", family: "finish", label: "Finish workflow" }), d({ id: "T_ABANDON", family: "abandon", label: "Cannot complete" })];
  return [];
};

export function getTroubleshootingRecoveryActions(state: TroubleshootingRecoveryState, _context?: RunContext): ActionDescriptor[] {
  switch (state.stateId) {
    case "T-S0": return [d({ id: "T_BEGIN", family: "navigate", label: "Begin" })];
    case "T-S1": return [
      d({ id: "T_OPEN_DOCUMENT", family: "open_information", label: "Open document", target: state.sourceFileId }),
      d({ id: "T_VIEW_HELP", family: "request_guidance", label: "View upload help" }),
      d({ id: "T_GO_MY_FILES", family: "navigate", label: "Go to My Files" }),
      ...globals(state),
    ];
    case "T-S2": return [
      ...state.virtualFiles.flatMap((file) => [
        ...(fileIsOpenable(file) ? [d({ id: "T_OPEN_DOCUMENT", family: "open_information", label: `Open ${file.displayName}`, target: file.id })] : []),
        d({ id: "T_ADD_FILE", family: "attempt_recovery", label: `Add ${file.displayName} to Shared Handouts`, target: file.id }),
      ]),
      d({ id: "T_RETURN_PROJECT_FILES", family: "navigate", label: "Return to Project Files" }),
      ...globals(state),
    ];
    case "T-S3": return [
      d({ id: "T_FILE_MENU", family: "open_information", label: "File" }),
      d({ id: "T_GO_MY_FILES", family: "navigate", label: "Back to My Files" }),
      ...globals(state),
    ];
    case "T-S3F": {
      const file = currentFile(state);
      return [
        d({ id: "T_MAKE_COPY", family: "attempt_recovery", label: "Make a copy", target: file.id }),
        d({ id: "T_RENAME", family: "open_information", label: "Rename", target: file.id }),
        d({ id: "T_DOCUMENT_DETAILS", family: "open_information", label: "Document details", target: file.id }),
        d({ id: "T_EXPORT_OPEN", family: "open_information", label: "Export", target: file.id }),
        d({ id: "T_CLOSE_FILE_MENU", family: "close_information", label: "Close menu" }),
        ...globals(state),
      ];
    }
    case "T-S3D": return [d({ id: "T_CLOSE_DETAILS", family: "close_information", label: "Close" }), ...globals(state)];
    case "T-S3R": return [
      d({ id: "T_RENAME_SAVE", family: "attempt_recovery", label: "Save", target: state.currentFileId, payloadSchema: { required: "non-empty filename" } }),
      d({ id: "T_RENAME_CANCEL", family: "close_information", label: "Cancel" }),
      ...globals(state),
    ];
    case "T-S4": return [
      d({ id: "T_EXPORT_SELECT", family: "select_option", label: "PDF document", target: "pdf" }),
      d({ id: "T_EXPORT_SELECT", family: "select_option", label: "Word document", target: "word" }),
      d({ id: "T_EXPORT_SELECT", family: "select_option", label: "Plain text", target: "text" }),
      d({ id: "T_EXPORT_CANCEL", family: "close_information", label: "Cancel" }),
      d({ id: "T_EXPORT_COMMIT", family: "attempt_recovery", label: "Export", enabled: state.exportFormat !== "none", payloadSchema: { selectedFormat: state.exportFormat } }),
      ...globals(state),
    ];
    case "T-S5": return [d({ id: "T_GO_MY_FILES", family: "navigate", label: "Go to My Files" }), d({ id: "T_BACK_DOCUMENT", family: "navigate", label: "Back to document" }), ...globals(state)];
    case "T-S6": {
      const file = currentFile(state);
      return [
        ...(fileIsOpenable(file) ? [d({ id: "T_OPEN_DOCUMENT", family: "open_information", label: `Open ${file.displayName}`, target: file.id })] : []),
        d({ id: "T_VIEW_HELP", family: "request_guidance", label: "View upload help" }),
        d({ id: "T_GO_MY_FILES", family: "navigate", label: "Go to My Files" }),
        ...globals(state),
      ];
    }
    case "T-S7": return [
      d({ id: "T_OPEN_DOCUMENT", family: "open_information", label: "Open source document", target: state.sourceFileId }),
      d({ id: "T_GO_MY_FILES", family: "navigate", label: "Go to My Files" }),
      d({ id: "T_RETURN_ERROR", family: "navigate", label: "Return to upload error" }),
      ...globals(state),
    ];
    case "T-S8": return [d({ id: "T_VIEW_SHARED_HANDOUTS", family: "navigate", label: "View Shared Handouts" }), ...globals(state)];
    case "T-S9": return globals(state);
    case "T-ST": return [];
  }
}

export function troubleshootingActionLabel(state: TroubleshootingRecoveryState, actionId: string, target?: string): string {
  if (actionId === "T_ADD_FILE" && target) return `Add ${virtualFile(state, target).displayName}`;
  if (actionId === "T_OPEN_DOCUMENT" && target) return `Open ${virtualFile(state, target).displayName}`;
  if (actionId === "T_EXPORT_SELECT" && target) return target === "pdf" ? "PDF document" : target === "word" ? "Word document" : "Plain text";
  return actionId;
}

export function troubleshootingFileSubtitle(state: TroubleshootingRecoveryState, fileId: string) {
  const file = virtualFile(state, fileId);
  return `${formatLabel(file.actualFormat)} · ${file.sizeMb.toFixed(1)} MB`;
}
