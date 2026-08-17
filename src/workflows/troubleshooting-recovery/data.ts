import type { JsonValue } from "../core/types";
export type VirtualFileFormat = "word_document" | "pdf" | "plain_text";
export type CreationOperation = "source" | "copy" | "export_pdf" | "export_word" | "export_text";

export interface VirtualFile {
  [key: string]: JsonValue;
  id: string;
  displayName: string;
  actualFormat: VirtualFileFormat;
  sizeMb: number;
  parentFileId: string | null;
  creationOperation: CreationOperation;
  contentVersion: "project-meeting-handout-v1";
}

export const HANDOUT_CONTENT = `Project Meeting Handout

Thursday project session

Agenda
1. Review open actions
2. Confirm room setup
3. Discuss implementation milestones
4. Assign follow-up owners

Prepared for the project team.`;

export const SOURCE_FILE: VirtualFile = {
  id: "handout_source",
  displayName: "Project Meeting Handout.docx",
  actualFormat: "word_document",
  sizeMb: 2.1,
  parentFileId: null,
  creationOperation: "source",
  contentVersion: "project-meeting-handout-v1",
};

export function formatLabel(format: VirtualFileFormat): string {
  if (format === "word_document") return "Word document";
  if (format === "pdf") return "PDF document";
  return "Plain text";
}

export function fileIsOpenable(file: VirtualFile): boolean {
  return file.actualFormat === "word_document";
}

export function fileIsAddable(file: VirtualFile): boolean {
  return file.actualFormat === "pdf" && file.sizeMb <= 10;
}

function nextAvailableName(files: VirtualFile[], base: string, extension: string): string {
  const names = new Set(files.map((file) => file.displayName));
  const first = `${base}.${extension}`;
  if (!names.has(first)) return first;
  let index = 2;
  while (names.has(`${base} ${index}.${extension}`)) index += 1;
  return `${base} ${index}.${extension}`;
}

export function nextCopyName(files: VirtualFile[]): string {
  const names = new Set(files.map((file) => file.displayName));
  const first = "Project Meeting Handout copy.docx";
  if (!names.has(first)) return first;
  let index = 2;
  while (names.has(`Project Meeting Handout copy ${index}.docx`)) index += 1;
  return `Project Meeting Handout copy ${index}.docx`;
}

export function nextExportName(files: VirtualFile[], format: VirtualFileFormat): string {
  if (format === "pdf") return nextAvailableName(files, "Project Meeting Handout", "pdf");
  if (format === "plain_text") return nextAvailableName(files, "Project Meeting Handout", "txt");
  const names = new Set(files.map((file) => file.displayName));
  const first = "Project Meeting Handout exported.docx";
  if (!names.has(first)) return first;
  let index = 2;
  while (names.has(`Project Meeting Handout exported ${index}.docx`)) index += 1;
  return `Project Meeting Handout exported ${index}.docx`;
}

export function generatedSize(format: VirtualFileFormat): number {
  if (format === "pdf") return 1.4;
  if (format === "plain_text") return 0.1;
  return 2.1;
}

export function generatedFileId(files: VirtualFile[], operation: CreationOperation): string {
  const count = files.filter((file) => file.creationOperation === operation).length + 1;
  return `${operation}_${count}`;
}
