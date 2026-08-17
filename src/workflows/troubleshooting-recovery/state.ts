import type { JsonValue, RunContext, WorkflowState } from "../core/types";
import { SOURCE_FILE, type VirtualFile } from "./data";

export type TroubleshootingStateId = "T-S0" | "T-S1" | "T-S2" | "T-S3" | "T-S3F" | "T-S3D" | "T-S3R" | "T-S4" | "T-S5" | "T-S6" | "T-S7" | "T-S8" | "T-S9" | "T-ST";
export type ExportFormatSelection = "none" | "pdf" | "word" | "text";
export type ErrorReturnState = "T-S1" | "T-S6";

export interface TroubleshootingRecoveryState extends WorkflowState {
  stateId: TroubleshootingStateId;
  sourceFileId: "handout_source";
  virtualFiles: VirtualFile[];
  currentFileId: string;
  fileMenuOpen: boolean;
  detailsOpen: boolean;
  helpOpen: boolean;
  exportFormat: ExportFormatSelection;
  sharedHandoutFileId: string | null;
  goalAchieved: boolean;
  workflowEnded: boolean;
  lastErrorState: ErrorReturnState;
  lastGeneratedFileId: string | null;
}

export function assertTroubleshootingCondition(condition: JsonValue): asserts condition is Record<string, never> {
  if (condition === null || Array.isArray(condition) || typeof condition !== "object" || Object.keys(condition).length !== 0) {
    throw new Error("Troubleshooting / Recovery accepts only an empty condition variant");
  }
}

export function createTroubleshootingRecoveryInitialState(context: RunContext): TroubleshootingRecoveryState {
  assertTroubleshootingCondition(context.conditionVariant);
  return {
    stateId: "T-S0",
    sourceFileId: "handout_source",
    virtualFiles: [{ ...SOURCE_FILE }],
    currentFileId: "handout_source",
    fileMenuOpen: false,
    detailsOpen: false,
    helpOpen: false,
    exportFormat: "none",
    sharedHandoutFileId: null,
    goalAchieved: false,
    workflowEnded: false,
    lastErrorState: "T-S1",
    lastGeneratedFileId: null,
  };
}

export function currentFile(state: TroubleshootingRecoveryState): VirtualFile {
  const file = state.virtualFiles.find((candidate) => candidate.id === state.currentFileId);
  if (!file) throw new Error(`Current virtual file does not exist: ${state.currentFileId}`);
  return file;
}

export function virtualFile(state: TroubleshootingRecoveryState, fileId: string): VirtualFile {
  const file = state.virtualFiles.find((candidate) => candidate.id === fileId);
  if (!file) throw new Error(`Unknown virtual file: ${fileId}`);
  return file;
}
