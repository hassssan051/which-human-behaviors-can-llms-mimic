import type { JsonValue, Presentation, RunContext } from "../core/types";
import { THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION } from "../core/versions";
import { getTroubleshootingRecoveryActions } from "./actions";
import { HANDOUT_CONTENT, formatLabel } from "./data";
import {
  TROUBLESHOOTING_HELP,
  TROUBLESHOOTING_INFORMATION_IDS,
  TROUBLESHOOTING_TASK_BRIEF,
  initialFailureView,
  isPdfNamedWord,
  subsequentFailureView,
} from "./content";
import {
  currentFile,
  virtualFile,
  type TroubleshootingRecoveryState,
} from "./state";

export interface TroubleshootingViewModel {
  screen:
    | "brief"
    | "failure"
    | "my_files"
    | "document"
    | "file_menu"
    | "details"
    | "rename"
    | "export"
    | "export_created"
    | "help"
    | "success"
    | "shared_handouts"
    | "terminal";
  taskBrief?: string;
  failure?:
    | ReturnType<typeof initialFailureView>
    | ReturnType<typeof subsequentFailureView>;
  files?: Array<{
    id: string;
    displayName: string;
    format: string;
    sizeMb: number;
    openable: boolean;
  }>;
  document?: { id: string; displayName: string; content: string };
  fileMenu?: { items: string[] };
  details?: { name: string; format: string; size: string; location: string };
  rename?: { fileId: string; currentName: string };
  exportDialog?: {
    selected: "none" | "pdf" | "word" | "text";
    options: Array<{ id: "pdf" | "word" | "text"; label: string }>;
  };
  exportCreated?: {
    title: string;
    fileId: string;
    filename: string;
    format: string;
  };
  help?: typeof TROUBLESHOOTING_HELP;
  success?: { title: string; filename: string; format: string; body: string };
  sharedHandouts?: { filename: string; format: string; body: string };
}

function exposureIds(state: TroubleshootingRecoveryState): string[] {
  switch (state.stateId) {
    case "T-S0":
      return ["troubleshooting.task_brief"];
    case "T-S1":
      return ["troubleshooting.failure.initial"];
    case "T-S2":
      return ["troubleshooting.my_files.list"];
    case "T-S3":
      return ["troubleshooting.document.content"];
    case "T-S3F":
      return ["troubleshooting.document.content", "troubleshooting.file_menu"];
    case "T-S3D":
      return [
        "troubleshooting.document.content",
        "troubleshooting.document_details",
      ];
    case "T-S3R":
      return [
        "troubleshooting.document.content",
        "troubleshooting.rename_form",
      ];
    case "T-S4":
      return [
        "troubleshooting.document.content",
        "troubleshooting.export_dialog",
      ];
    case "T-S5":
      return ["troubleshooting.export_result"];
    case "T-S6":
      return [
        isPdfNamedWord(currentFile(state))
          ? "troubleshooting.failure.extension_mismatch"
          : "troubleshooting.failure.subsequent",
      ];
    case "T-S7":
      return ["troubleshooting.help"];
    case "T-S8":
      return ["troubleshooting.success.added"];
    case "T-S9":
      return ["troubleshooting.shared_handouts"];
    case "T-ST":
      return [];
  }
}

function model(state: TroubleshootingRecoveryState): TroubleshootingViewModel {
  switch (state.stateId) {
    case "T-S0":
      return { screen: "brief", taskBrief: TROUBLESHOOTING_TASK_BRIEF };
    case "T-S1":
      return { screen: "failure", failure: initialFailureView() };
    case "T-S2":
      return {
        screen: "my_files",
        files: state.virtualFiles.map((file) => ({
          id: file.id,
          displayName: file.displayName,
          format: formatLabel(file.actualFormat),
          sizeMb: file.sizeMb,
          openable: file.actualFormat === "word_document",
        })),
      };
    case "T-S3": {
      const file = currentFile(state);
      return {
        screen: "document",
        document: {
          id: file.id,
          displayName: file.displayName,
          content: HANDOUT_CONTENT,
        },
      };
    }
    case "T-S3F": {
      const file = currentFile(state);
      return {
        screen: "file_menu",
        document: {
          id: file.id,
          displayName: file.displayName,
          content: HANDOUT_CONTENT,
        },
        fileMenu: {
          items: [
            "Make a copy",
            "Rename",
            "Document details",
            "Export",
            "Close menu",
          ],
        },
      };
    }
    case "T-S3D": {
      const file = currentFile(state);
      return {
        screen: "details",
        document: {
          id: file.id,
          displayName: file.displayName,
          content: HANDOUT_CONTENT,
        },
        details: {
          name: file.displayName,
          format: formatLabel(file.actualFormat),
          size: `${file.sizeMb.toFixed(1)} MB`,
          location: "My Files",
        },
      };
    }
    case "T-S3R": {
      const file = currentFile(state);
      return {
        screen: "rename",
        document: {
          id: file.id,
          displayName: file.displayName,
          content: HANDOUT_CONTENT,
        },
        rename: { fileId: file.id, currentName: file.displayName },
      };
    }
    case "T-S4": {
      const file = currentFile(state);
      return {
        screen: "export",
        document: {
          id: file.id,
          displayName: file.displayName,
          content: HANDOUT_CONTENT,
        },
        exportDialog: {
          selected: state.exportFormat,
          options: [
            { id: "pdf", label: "PDF document" },
            { id: "word", label: "Word document" },
            { id: "text", label: "Plain text" },
          ],
        },
      };
    }
    case "T-S5": {
      const file = virtualFile(
        state,
        state.lastGeneratedFileId ?? state.currentFileId,
      );
      return {
        screen: "export_created",
        exportCreated: {
          title:
            file.creationOperation === "copy"
              ? "Copy created in My Files"
              : "Export created in My Files",
          fileId: file.id,
          filename: file.displayName,
          format: formatLabel(file.actualFormat),
        },
      };
    }
    case "T-S6":
      return {
        screen: "failure",
        failure: subsequentFailureView(currentFile(state)),
      };
    case "T-S7":
      return { screen: "help", help: TROUBLESHOOTING_HELP };
    case "T-S8": {
      const file = virtualFile(
        state,
        state.sharedHandoutFileId ?? state.currentFileId,
      );
      return {
        screen: "success",
        success: {
          title: "Handout added",
          filename: file.displayName,
          format: "PDF document",
          body: "The handout is now available in Shared Handouts.",
        },
      };
    }
    case "T-S9": {
      const file = virtualFile(
        state,
        state.sharedHandoutFileId ?? state.currentFileId,
      );
      return {
        screen: "shared_handouts",
        sharedHandouts: {
          filename: file.displayName,
          format: "PDF document",
          body: "Available to the project team",
        },
      };
    }
    case "T-ST":
      return { screen: "terminal" };
  }
}

export function createTroubleshootingRecoveryPresentation(
  state: TroubleshootingRecoveryState,
  context: RunContext,
): Presentation {
  const exposed = exposureIds(state);
  for (const id of exposed)
    if (!(TROUBLESHOOTING_INFORMATION_IDS as readonly string[]).includes(id))
      throw new Error(`Unknown Troubleshooting information ID: ${id}`);
  return {
    id: context.presentationId,
    workflowId: "troubleshooting_recovery",
    workflowVersion: "troubleshooting-recovery-1.1.0",
    observationSchemaVersion: THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION,
    representationVersion: "troubleshooting-view-1.1.0",
    stateId: state.stateId,
    stateParameters: state as unknown as JsonValue,
    conditionVariant: context.conditionVariant,
    displayOrder:
      state.stateId === "T-S3F"
        ? ["Make a copy", "Rename", "Document details", "Export", "Close menu"]
        : [],
    exposedInformationIds: exposed,
    actions: getTroubleshootingRecoveryActions(state, context),
    viewModel: model(state) as unknown as JsonValue,
  };
}
