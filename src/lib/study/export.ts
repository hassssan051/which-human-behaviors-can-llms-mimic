import { createHash } from "node:crypto";
import { isWorkflowId } from "@/workflows/core/registry";

export type ExportScope = "study" | "test";

export function assertExportScope(cohortPhase: "study" | "test", scope: ExportScope): void {
  if (cohortPhase !== scope) throw new Error(`${cohortPhase} cohorts cannot enter ${scope} exports`);
}

export function assertActiveWorkflowUniverse(workflowIds: string[]): void {
  const unknown = workflowIds.find((workflowId) => !isWorkflowId(workflowId));
  if (unknown) throw new Error(`Obsolete or unknown workflow cannot enter active export: ${unknown}`);
}

export function sha256(value: string | Uint8Array): string {
  return createHash("sha256").update(value).digest("hex");
}

export function csv(rows: Array<Record<string, unknown>>): string {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const cell = (value: unknown) => {
    const text = value === null || value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return `${headers.join(",")}\n${rows.map((row) => headers.map((header) => cell(row[header])).join(",")).join("\n")}\n`;
}
