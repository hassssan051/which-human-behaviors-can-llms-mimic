import type { Presentation, SemanticAction } from "@/workflows/core/types";

export type SendAction = (
  action: Pick<
    SemanticAction,
    "id" | "target" | "before" | "after" | "payload"
  >,
) => void;

export type TroubleshootingModel = {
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
  failure?: {
    kind?: string;
    title: string;
    filename: string;
    format?: string;
    accepts: string;
    body: string;
  };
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
  help?: { title: string; paragraphs: readonly string[] };
  success?: { title: string; filename: string; format: string; body: string };
  sharedHandouts?: { filename: string; format: string; body: string };
};

export interface TroubleshootingScreenProps {
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
  model: TroubleshootingModel;
}
