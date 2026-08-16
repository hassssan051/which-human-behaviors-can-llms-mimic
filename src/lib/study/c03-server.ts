import "server-only";
import { createHash } from "node:crypto";
import { and, asc, eq, sql } from "drizzle-orm";
import type { Presentation, SemanticRecord } from "@/lib/workflow/types";
import { database } from "@/db/client";
import { derivedMeasures, presentationReceipts, semanticEvents, workflowAssignments, workflowRuns } from "@/db/schema";
import { z } from "zod";
import { c03ConditionSchema, presentationReceiptSchema, semanticActionSchema } from "./schemas";
import { deriveC03Measures } from "@/workflows/c03/derive";
import { createC03InitialState, createC03Presentation } from "@/workflows/c03/module";
import { applyC03Action, restoreC03Runtime, startC03Runtime, type C03Runtime } from "@/workflows/c03/runtime";
import type { C03State } from "@/workflows/c03/types";

const nonceHash = (nonce: string) => createHash("sha256").update(nonce).digest("hex");

const responsePresentation = (presentation: Presentation<C03State>) => ({
  id: presentation.id,
  workflowId: presentation.workflowId,
  workflowVersion: presentation.workflowVersion,
  representationVersion: presentation.representationVersion,
  state: presentation.state,
  visibleContentIds: presentation.visibleContentIds,
  availableActions: presentation.availableActions,
  displayOrder: presentation.displayOrder,
});

function eventRows(runId: string, records: SemanticRecord[], idempotencyKey?: string) {
  return records.map((record) => ({
    runId,
    sequence: record.sequence,
    eventType: record.type,
    presentationId: record.presentationId,
    actionId: record.actionId,
    targetId: record.targetId,
    stateId: record.stateId,
    payload: record.payload,
    idempotencyKey: record.type === "c03.action.accepted" ? idempotencyKey : undefined,
  }));
}

export async function startCollectedC03(participantId: string, input: unknown) {
  const parsed = z.object({ tabNonce: presentationReceiptSchema.shape.tabNonce }).parse(input);
  const db = database();
  const result = await db.transaction(async (tx) => {
    const [assignment] = await tx.select().from(workflowAssignments)
      .where(and(eq(workflowAssignments.participantId, participantId), eq(workflowAssignments.workflowId, "C03"))).limit(1);
    if (!assignment) throw new Error("No C03 assignment exists for this participant");
    const existing = await tx.select().from(workflowRuns).where(eq(workflowRuns.assignmentId, assignment.id)).limit(1);
    if (existing.length) {
      const run = existing[0];
      if (run.disposition !== "active") throw new Error("C03 cannot be repeated after closure or invalidation");
      if (run.tabNonceHash !== nonceHash(parsed.tabNonce)) {
        await tx.update(workflowRuns).set({ disposition: "invalidated_other_tab", exclusionReason: "tab_nonce_mismatch", endedAt: new Date() }).where(eq(workflowRuns.id, run.id));
        return { invalidated: true as const };
      }
      const state = run.state as C03State;
      const rows = await tx.select().from(semanticEvents).where(eq(semanticEvents.runId, run.id)).orderBy(asc(semanticEvents.sequence));
      const trace: SemanticRecord[] = rows.map((record) => ({
        sequence: record.sequence, type: record.eventType, presentationId: record.presentationId ?? undefined,
        actionId: record.actionId ?? undefined, targetId: record.targetId ?? undefined,
        stateId: record.stateId ?? undefined, payload: (record.payload ?? undefined) as Record<string, unknown> | undefined,
      }));
      const presentation = createC03Presentation(state, run.currentPresentationId!);
      const restored = restoreC03Runtime({
        state, presentation, trace,
        presentationOrdinal: trace.filter((record) => record.type === "c03.presentation.completed").length,
        exposedContentIds: trace.filter((record) => record.type.startsWith("c03.exposure.")).map((record) => String(record.payload?.contentId)).filter(Boolean),
      });
      const added = restored.trace.slice(trace.length);
      await tx.insert(semanticEvents).values(eventRows(run.id, added));
      await tx.update(workflowRuns).set({
        state: restored.state,
        currentPresentationId: restored.presentation.id,
        lastSequence: restored.trace.length,
      }).where(eq(workflowRuns.id, run.id));
      return { runId: run.id, restored: true, presentation: responsePresentation(restored.presentation) };
    }
    const condition = c03ConditionSchema.parse(assignment.conditions);
    const runtime = startC03Runtime(createC03InitialState(condition));
    const [run] = await tx.insert(workflowRuns).values({
      participantId,
      assignmentId: assignment.id,
      workflowId: "C03",
      workflowVersion: "1.0.0",
      schemaVersion: "1.0.0",
      representationVersion: "c03-view-1",
      tabNonceHash: nonceHash(parsed.tabNonce),
      state: runtime.state,
      currentPresentationId: runtime.presentation.id,
      lastSequence: runtime.trace.length,
    }).returning();
    await tx.insert(semanticEvents).values(eventRows(run.id, runtime.trace));
    return { runId: run.id, restored: false, presentation: responsePresentation(runtime.presentation) };
  });
  if ("invalidated" in result) throw new Error("The partial C03 run was invalidated because it was opened in another tab");
  return result;
}

export async function acceptC03Receipt(participantId: string, input: unknown) {
  const receipt = presentationReceiptSchema.parse(input);
  const db = database();
  const [run] = await db.select().from(workflowRuns).where(and(eq(workflowRuns.id, receipt.runId), eq(workflowRuns.participantId, participantId))).limit(1);
  if (!run || run.disposition !== "active") throw new Error("Active run not found");
  if (run.tabNonceHash !== nonceHash(receipt.tabNonce)) throw new Error("Tab nonce mismatch");
  if (run.currentPresentationId !== receipt.presentationId) throw new Error("Stale presentation receipt");
  if (receipt.viewport.width < 1280 || receipt.viewport.height < 800) {
    await db.update(workflowRuns).set({ disposition: "technical_invalid", exclusionReason: "viewport_below_minimum", endedAt: new Date() }).where(eq(workflowRuns.id, run.id));
    throw new Error("Viewport is below the 1280 × 800 study minimum");
  }
  const canonical = createC03Presentation(run.state as C03State, run.currentPresentationId);
  const actionKey = (action: { id: string; targetId?: string }) => `${action.id}:${action.targetId ?? ""}`;
  if (JSON.stringify([...receipt.visibleContentIds].sort()) !== JSON.stringify([...canonical.visibleContentIds].sort()) ||
      JSON.stringify(receipt.availableActions.map(actionKey).sort()) !== JSON.stringify(canonical.availableActions.map(actionKey).sort())) {
    await db.update(workflowRuns).set({ disposition: "technical_invalid", exclusionReason: "presentation_receipt_mismatch", endedAt: new Date() }).where(eq(workflowRuns.id, run.id));
    throw new Error("Presentation receipt does not match the server-issued presentation");
  }
  if (JSON.stringify(receipt.displayOrder) !== JSON.stringify(canonical.displayOrder)) {
    await db.update(workflowRuns).set({ disposition: "technical_invalid", exclusionReason: "presentation_order_mismatch", endedAt: new Date() }).where(eq(workflowRuns.id, run.id));
    throw new Error("Presented order does not match the assigned condition");
  }
  await db.insert(presentationReceipts).values({ runId: run.id, presentationId: receipt.presentationId, receipt }).onConflictDoNothing();
  return { accepted: true };
}

export async function acceptC03Action(participantId: string, input: unknown) {
  const action = semanticActionSchema.parse(input);
  const db = database();
  const result = await db.transaction(async (tx) => {
    await tx.update(workflowRuns).set({ lastSequence: sql`${workflowRuns.lastSequence}` })
      .where(and(eq(workflowRuns.id, action.runId), eq(workflowRuns.participantId, participantId)));
    const [run] = await tx.select().from(workflowRuns).where(and(eq(workflowRuns.id, action.runId), eq(workflowRuns.participantId, participantId))).limit(1);
    if (!run || run.disposition !== "active") throw new Error("Active run not found");
    const duplicate = await tx.select({ sequence: semanticEvents.sequence }).from(semanticEvents)
      .where(and(eq(semanticEvents.runId, run.id), eq(semanticEvents.idempotencyKey, action.idempotencyKey))).limit(1);
    if (duplicate.length) return { duplicate: true, presentation: responsePresentation(createC03Presentation(run.state as C03State, run.currentPresentationId!)) };
    if (run.tabNonceHash !== nonceHash(action.tabNonce)) {
      await tx.update(workflowRuns).set({ disposition: "invalidated_other_tab", exclusionReason: "tab_nonce_mismatch", endedAt: new Date() }).where(eq(workflowRuns.id, run.id));
      return { invalidated: true as const };
    }
    if (run.currentPresentationId !== action.presentationId) throw new Error("Stale presentation");
    const receipt = await tx.select({ id: presentationReceipts.id }).from(presentationReceipts)
      .where(and(eq(presentationReceipts.runId, run.id), eq(presentationReceipts.presentationId, action.presentationId))).limit(1);
    if (!receipt.length) throw new Error("Presentation receipt required before action");
    const rows = await tx.select().from(semanticEvents).where(eq(semanticEvents.runId, run.id)).orderBy(asc(semanticEvents.sequence));
    const trace: SemanticRecord[] = rows.map((record) => ({
      sequence: record.sequence, type: record.eventType, presentationId: record.presentationId ?? undefined,
      actionId: record.actionId ?? undefined, targetId: record.targetId ?? undefined,
      stateId: record.stateId ?? undefined, payload: (record.payload ?? undefined) as Record<string, unknown> | undefined,
    }));
    const state = run.state as C03State;
    const presentation = createC03Presentation(state, run.currentPresentationId!);
    const runtime: C03Runtime = {
      state, presentation, trace,
      presentationOrdinal: trace.filter((record) => record.type === "c03.presentation.completed").length,
      exposedContentIds: trace.filter((record) => record.type.startsWith("c03.exposure.")).map((record) => String(record.payload?.contentId)).filter(Boolean),
    };
    const next = applyC03Action(runtime, {
      id: action.actionId, targetId: action.targetId,
      sourcePresentationId: action.presentationId, idempotencyKey: action.idempotencyKey,
    });
    const added = next.trace.slice(trace.length);
    await tx.insert(semanticEvents).values(eventRows(run.id, added, action.idempotencyKey));
    await tx.update(workflowRuns).set({
      state: next.state,
      currentPresentationId: next.presentation.id,
      lastSequence: next.trace.length,
      disposition: next.state.taskEnded ? "valid_ended" : "active",
      endedAt: next.state.taskEnded ? new Date() : undefined,
    }).where(eq(workflowRuns.id, run.id));
    if (next.state.taskEnded) {
      const measures = deriveC03Measures(next.trace);
      await tx.insert(derivedMeasures).values(measures.map((item) => ({
        runId: run.id, measureId: item.id, derivationVersion: "1.0.0", status: item.status,
        value: item.value, numerator: item.numerator, denominator: item.denominator,
        evidenceSequences: item.evidenceSequences ?? [],
      })));
    }
    return { duplicate: false, presentation: responsePresentation(next.presentation), ended: next.state.taskEnded };
  });
  if ("invalidated" in result) throw new Error("The partial C03 run was invalidated by a different tab");
  return result;
}
