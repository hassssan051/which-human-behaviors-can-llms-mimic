import { formatLabel, type VirtualFile } from "./data";

export const TROUBLESHOOTING_TASK_BRIEF = `The Project Meeting Handout needs to be available in the team's Shared Handouts folder. An earlier attempt to add the supplied document did not work.\n\nMake the handout available to the team.\n\nThis is a simulation; no real files will be uploaded or downloaded. When you are satisfied that the task is complete, use Finish workflow.`;

export const TROUBLESHOOTING_HELP = {
  title: "Add a handout to Project Files",
  paragraphs: [
    "Shared Handouts accepts PDF documents up to 10 MB.",
    "If your source document uses another format, create a PDF copy using the document application's export options. The original file can remain unchanged.",
    "After the PDF copy is created, return to My Files and add that PDF to Shared Handouts.",
  ],
} as const;

export const TROUBLESHOOTING_INFORMATION_IDS = [
  "troubleshooting.task_brief",
  "troubleshooting.failure.initial",
  "troubleshooting.my_files.list",
  "troubleshooting.document.content",
  "troubleshooting.file_menu",
  "troubleshooting.document_details",
  "troubleshooting.rename_form",
  "troubleshooting.export_dialog",
  "troubleshooting.export_result",
  "troubleshooting.failure.subsequent",
  "troubleshooting.failure.extension_mismatch",
  "troubleshooting.help",
  "troubleshooting.success.added",
  "troubleshooting.shared_handouts",
] as const;

export function isPdfNamedWord(file: VirtualFile): boolean {
  return file.actualFormat === "word_document" && file.displayName.trim().toLowerCase().endsWith(".pdf");
}

export function initialFailureView() {
  return {
    title: "Handout could not be added",
    filename: "Project Meeting Handout.docx",
    format: "Word document (.docx)",
    accepts: "PDF documents up to 10 MB",
    body: "The selected file is not a supported format.",
  };
}

export function subsequentFailureView(file: VirtualFile) {
  if (isPdfNamedWord(file)) {
    return {
      kind: "extension_mismatch" as const,
      title: "Handout could not be added",
      filename: file.displayName,
      body: "The file is named as a PDF, but its actual format is still a Word document.",
      accepts: "Shared Handouts accepts PDF documents up to 10 MB.",
    };
  }
  return {
    kind: "unsupported_format" as const,
    title: "Handout could not be added",
    filename: file.displayName,
    format: formatLabel(file.actualFormat),
    accepts: "PDF documents up to 10 MB",
    body: "The selected file is not a supported format.",
  };
}
