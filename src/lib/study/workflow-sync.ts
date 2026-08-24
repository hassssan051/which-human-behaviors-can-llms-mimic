"use client";

import { LOCAL_FIRST_EXECUTION_PROTOCOL } from "./client-workflow-engine";
import { useWorkflowRunStore } from "@/stores/workflow-run-store";

export interface WorkflowSyncResult {
  confirmedThrough: number;
  ended: boolean;
  next: string | null;
}

let inFlight: Promise<WorkflowSyncResult | null> | null = null;

export class WorkflowSyncRequestError extends Error {
  constructor(message: string, readonly retryable: boolean, readonly status: number | null = null) {
    super(message);
    this.name = "WorkflowSyncRequestError";
  }
}

async function postCurrentBatch(tabNonce: string): Promise<WorkflowSyncResult | null> {
  const store = useWorkflowRunStore.getState();
  const active = store.active;
  if (!active || active.pending.length === 0) return null;
  if (store.syncStatus === "blocked") {
    throw new WorkflowSyncRequestError(store.syncError ?? "This workflow cannot continue because its record was rejected.", false);
  }
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    store.setSyncStatus("offline");
    throw new WorkflowSyncRequestError("You are offline. Progress is saved on this device and will retry when reconnected.", true);
  }
  const entries = active.pending.slice(0, 20);
  store.setSyncStatus("syncing");
  let response: Response;
  try {
    response = await fetch(`/api/workflows/${active.workflowId}/sync`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({
        runId: active.runId,
        tabNonce,
        executionProtocolVersion: LOCAL_FIRST_EXECUTION_PROTOCOL,
        entries,
      }),
    });
  } catch {
    throw new WorkflowSyncRequestError("The connection was interrupted. Progress remains saved on this device.", true);
  }
  const result = await response.json().catch(() => ({})) as Partial<WorkflowSyncResult> & { error?: string };
  if (!response.ok) {
    throw new WorkflowSyncRequestError(
      result.error ?? "Progress could not be synchronized.",
      response.status >= 500,
      response.status,
    );
  }
  if (typeof result.confirmedThrough !== "number" || typeof result.ended !== "boolean") {
    throw new WorkflowSyncRequestError("The synchronization response was invalid.", true, response.status);
  }
  useWorkflowRunStore.getState().acknowledge(result.confirmedThrough);
  return { confirmedThrough: result.confirmedThrough, ended: result.ended, next: result.next ?? null };
}

export async function flushWorkflowQueue(tabNonce: string): Promise<WorkflowSyncResult | null> {
  if (inFlight) {
    const completed = await inFlight;
    if (useWorkflowRunStore.getState().active?.pending.length) return flushWorkflowQueue(tabNonce);
    return completed;
  }
  inFlight = postCurrentBatch(tabNonce).catch((error) => {
    const nonRetryable = error instanceof WorkflowSyncRequestError && !error.retryable;
    useWorkflowRunStore.getState().setSyncStatus(
      nonRetryable ? "blocked" : typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "failed",
      error instanceof Error ? error.message : "Progress could not be synchronized.",
    );
    throw error;
  }).finally(() => { inFlight = null; });
  const result = await inFlight;
  if (useWorkflowRunStore.getState().active?.pending.length) {
    const later = await flushWorkflowQueue(tabNonce);
    return later ?? result;
  }
  return result;
}

export function scheduleWorkflowSync(tabNonce: string): void {
  if (useWorkflowRunStore.getState().syncStatus === "blocked") return;
  window.setTimeout(() => { void flushWorkflowQueue(tabNonce).catch(() => undefined); }, 0);
}
