"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  executeLocalWorkflowAction,
  LOCAL_FIRST_EXECUTION_PROTOCOL,
  clientObservationProof,
  type ClientActionInput,
  type ClientObservationProof,
} from "@/lib/study/client-workflow-engine";
import type {
  JsonValue,
  Presentation,
  StudyPhase,
  WorkflowId,
  WorkflowState,
} from "@/workflows/core/types";

export interface LocalPresentationReceipt {
  id: string;
  presentationId: string;
  renderedSemanticInformationIds: string[];
  renderedSemanticActionIds: string[];
  viewport: { width: number; height: number };
  clientMonotonicTimestamp: number;
}

export interface PendingWorkflowEntry {
  idempotencyKey: string;
  observationIndex: number;
  sourcePresentation: Presentation;
  receipt: LocalPresentationReceipt;
  action: ClientActionInput;
  clientStateAfter: WorkflowState;
  clientPresentationAfter: Presentation;
  clientObservation: ClientObservationProof;
  clientMonotonicTimestamp: number;
  clientWallClockTimestamp: number;
}

export interface ActiveLocalRun {
  runId: string;
  workflowId: WorkflowId;
  workflowVersion: string;
  phase: StudyPhase;
  conditionVariant: JsonValue;
  executionProtocolVersion: typeof LOCAL_FIRST_EXECUTION_PROTOCOL;
  ownerTabId: string;
  state: WorkflowState;
  presentation: Presentation;
  observationIndex: number;
  goalAchievedEver: boolean;
  currentReceipt: LocalPresentationReceipt;
  pending: PendingWorkflowEntry[];
  lastServerConfirmedIndex: number;
  lastActionMonotonicTimestamp: number;
  ended: boolean;
}

interface ServerRunSnapshot {
  runId: string;
  workflowId: WorkflowId;
  workflowVersion: string;
  phase: StudyPhase;
  state: WorkflowState;
  presentation: Presentation;
  goalAchievedEver: boolean;
  lastServerConfirmedIndex: number;
  ownerTabId: string;
  viewport: { width: number; height: number };
}

interface WorkflowRunStore {
  active: ActiveLocalRun | null;
  hydrated: boolean;
  syncStatus: "idle" | "syncing" | "offline" | "failed" | "blocked";
  syncError: string | null;
  setHydrated(): void;
  initialize(snapshot: ServerRunSnapshot): void;
  acceptAction(action: ClientActionInput, timing: { monotonic: number; wallClock: number }): void;
  acknowledge(index: number): void;
  setSyncStatus(status: WorkflowRunStore["syncStatus"], error?: string | null): void;
  clear(): void;
}

function makeReceipt(presentation: Presentation, viewport: { width: number; height: number }, timestamp: number): LocalPresentationReceipt {
  return {
    id: crypto.randomUUID(),
    presentationId: presentation.id,
    renderedSemanticInformationIds: presentation.exposedInformationIds,
    renderedSemanticActionIds: presentation.actions
      .filter((action) => action.existsInState && action.exposed && action.enabled)
      .map((action) => action.id),
    viewport,
    clientMonotonicTimestamp: timestamp,
  };
}

export const useWorkflowRunStore = create<WorkflowRunStore>()(persist((set) => ({
  active: null,
  hydrated: false,
  syncStatus: "idle",
  syncError: null,
  setHydrated: () => set({ hydrated: true }),
  initialize: (snapshot) => set((current) => {
    if (current.active?.runId === snapshot.runId) {
      if (current.active.ownerTabId !== snapshot.ownerTabId) throw new Error("This workflow is already active in another tab.");
      if (current.active.executionProtocolVersion !== LOCAL_FIRST_EXECUTION_PROTOCOL) throw new Error("Execution protocol mismatch.");
      return current;
    }
    const timestamp = performance.timeOrigin + performance.now();
    return {
      active: {
        runId: snapshot.runId,
        workflowId: snapshot.workflowId,
        workflowVersion: snapshot.workflowVersion,
        phase: snapshot.phase,
        conditionVariant: snapshot.presentation.conditionVariant,
        executionProtocolVersion: LOCAL_FIRST_EXECUTION_PROTOCOL,
        ownerTabId: snapshot.ownerTabId,
        state: snapshot.state,
        presentation: snapshot.presentation,
        observationIndex: snapshot.lastServerConfirmedIndex === 0 ? 1 : snapshot.lastServerConfirmedIndex,
        goalAchievedEver: snapshot.goalAchievedEver,
        currentReceipt: makeReceipt(snapshot.presentation, snapshot.viewport, timestamp),
        pending: [],
        lastServerConfirmedIndex: snapshot.lastServerConfirmedIndex,
        lastActionMonotonicTimestamp: 0,
        ended: false,
      },
      syncStatus: "idle",
      syncError: null,
    };
  }),
  acceptAction: (action, timing) => set((current) => {
    const active = current.active;
    if (!active || active.ended || current.syncStatus === "blocked") return current;
    const monotonic = Math.max(timing.monotonic, active.lastActionMonotonicTimestamp + Number.EPSILON);
    const observationIndex = active.observationIndex + 1;
    const result = executeLocalWorkflowAction({
      runId: active.runId,
      workflowId: active.workflowId,
      phase: active.phase,
      state: active.state,
      presentation: active.presentation,
      observationIndex,
      goalAchievedEver: active.goalAchievedEver,
      receiptId: active.currentReceipt.id,
      action,
    });
    const entry: PendingWorkflowEntry = {
      idempotencyKey: crypto.randomUUID(),
      observationIndex,
      sourcePresentation: active.presentation,
      receipt: active.currentReceipt,
      action,
      clientStateAfter: result.state,
      clientPresentationAfter: result.presentation,
      clientObservation: clientObservationProof(result.observation),
      clientMonotonicTimestamp: monotonic,
      clientWallClockTimestamp: timing.wallClock,
    };
    return {
      active: {
        ...active,
        state: result.state,
        presentation: result.presentation,
        observationIndex,
        goalAchievedEver: result.goalAchievedEver,
        currentReceipt: makeReceipt(result.presentation, active.currentReceipt.viewport, monotonic),
        pending: [...active.pending, entry],
        lastActionMonotonicTimestamp: monotonic,
        ended: result.ended,
      },
    };
  }),
  acknowledge: (index) => set((current) => current.active ? ({
    active: {
      ...current.active,
      pending: current.active.pending.filter((entry) => entry.observationIndex > index),
      lastServerConfirmedIndex: Math.max(current.active.lastServerConfirmedIndex, index),
    },
    syncStatus: "idle",
    syncError: null,
  }) : current),
  setSyncStatus: (syncStatus, syncError = null) => set({ syncStatus, syncError }),
  clear: () => set({ active: null, syncStatus: "idle", syncError: null }),
}), {
  name: "human-study-active-workflow-v1",
  partialize: (state) => ({ active: state.active }),
  onRehydrateStorage: () => (state) => state?.setHydrated(),
}));
