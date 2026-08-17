import { asc, eq, inArray } from "drizzle-orm";
import { strToU8, zipSync } from "fflate";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import {
  cohorts,
  derivedMeasures,
  facetScores,
  familiarityResponses,
  participants,
  presentationReceipts,
  surveyResponses,
  transferRecords,
  workflowAssignments,
  workflowObservations,
  workflowPresentations,
  workflowRuns,
} from "@/db/schema";
import { assertActiveWorkflowUniverse, assertExportScope, csv, sha256 } from "@/lib/study/export";
import { assertSameOrigin } from "@/lib/study/request-security";
import { requireResearcher } from "@/lib/supabase/server";
import { workflowRegistry } from "@/workflows/core/registry";
import { WORKFLOW_IDS } from "@/workflows/core/types";

const inputSchema = z.object({
  cohortId: z.string().uuid(),
  exportVersion: z.string().min(1).max(40).default("2.0.0"),
  scope: z.enum(["study", "test"]).default("study"),
});

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  try { await requireResearcher(); }
  catch { return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  const parsed = inputSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const db = database();
  const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, parsed.data.cohortId)).limit(1);
  if (!cohort) return NextResponse.json({ error: "cohort_not_found" }, { status: 404 });
  try { assertExportScope(cohort.phase, parsed.data.scope); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "export_scope_mismatch" }, { status: 409 }); }

  const participantRows = await db.select({
    participantId: participants.id,
    participantReference: participants.reference,
    currentStage: participants.currentStage,
    currentWorkflowOrdinal: participants.currentWorkflowOrdinal,
    issuedAt: participants.issuedAt,
    practiceCompletedAt: participants.practiceCompletedAt,
    completedAt: participants.completedAt,
    withdrawnAt: participants.withdrawnAt,
  }).from(participants).where(eq(participants.cohortId, cohort.id));
  const participantIds = participantRows.map((row) => row.participantId);
  const assignmentRows = participantIds.length ? await db.select().from(workflowAssignments).where(inArray(workflowAssignments.participantId, participantIds)) : [];
  const runRows = participantIds.length ? await db.select().from(workflowRuns).where(inArray(workflowRuns.participantId, participantIds)) : [];
  try { assertActiveWorkflowUniverse([...assignmentRows.map((row) => row.workflowId), ...runRows.map((row) => row.workflowId)]); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "invalid_workflow_universe" }, { status: 409 }); }
  const runIds = runRows.map((row) => row.id);
  const measureRows = runIds.length ? await db.select().from(derivedMeasures).where(inArray(derivedMeasures.runId, runIds)) : [];
  const observationRows = runIds.length ? await db.select().from(workflowObservations).where(inArray(workflowObservations.runId, runIds)).orderBy(asc(workflowObservations.runId), asc(workflowObservations.observationIndex)) : [];
  const presentationRows = runIds.length ? await db.select().from(workflowPresentations).where(inArray(workflowPresentations.runId, runIds)).orderBy(asc(workflowPresentations.runId), asc(workflowPresentations.ordinal)) : [];
  const receiptRows = runIds.length ? await db.select().from(presentationReceipts).where(inArray(presentationReceipts.runId, runIds)) : [];
  const responseRows = participantIds.length ? await db.select().from(surveyResponses).where(inArray(surveyResponses.participantId, participantIds)) : [];
  const facetRows = participantIds.length ? await db.select().from(facetScores).where(inArray(facetScores.participantId, participantIds)) : [];
  const familiarityRows = participantIds.length ? await db.select().from(familiarityResponses).where(inArray(familiarityResponses.participantId, participantIds)) : [];
  const receiptByPresentation = new Map(receiptRows.map((receipt) => [receipt.presentationId, receipt]));

  const workflowCodebook = Object.fromEntries(WORKFLOW_IDS.map((id) => [id, workflowRegistry.get(id)!.metadata]));
  const actionCodebook = Object.fromEntries(WORKFLOW_IDS.map((id) => [id, workflowRegistry.get(id)!.observationManifest.actionIds]));
  const informationCodebook = Object.fromEntries(WORKFLOW_IDS.map((id) => [id, workflowRegistry.get(id)!.observationManifest.informationUnitIds]));
  const measureCodebook = Object.fromEntries(WORKFLOW_IDS.map((id) => [id, workflowRegistry.get(id)!.measureManifest.definitions]));
  const qualityRows = runRows.map((run) => ({
    runId: run.id,
    participantId: run.participantId,
    workflowId: run.workflowId,
    disposition: run.disposition,
    endingStatus: run.endingStatus,
    qualityStatus: run.qualityStatus,
    technicalReason: run.technicalReason,
  }));
  const evidenceJsonl = presentationRows.map((row) => {
    const receipt = receiptByPresentation.get(row.id);
    return JSON.stringify({
      presentation: row.presentation,
      acceptedReceipt: receipt ? {
        id: receipt.id,
        renderedInformationIds: receipt.renderedInformationIds,
        renderedActionIds: receipt.renderedActionIds,
        viewport: { width: receipt.viewportWidth, height: receipt.viewportHeight },
        clientMonotonicTimestamp: receipt.clientMonotonicTimestamp,
        acceptedAt: receipt.acceptedAt,
      } : null,
    });
  }).join("\n") + (presentationRows.length ? "\n" : "");

  const textFiles: Record<string, string> = {
    "participants.csv": csv(participantRows),
    "workflow_assignments.csv": csv(assignmentRows),
    "workflow_runs.csv": csv(runRows.map((run) => ({
      id: run.id,
      participantId: run.participantId,
      assignmentId: run.assignmentId,
      workflowId: run.workflowId,
      workflowVersion: run.workflowVersion,
      observationSchemaVersion: run.observationSchemaVersion,
      derivationVersion: run.derivationVersion,
      representationVersion: run.representationVersion,
      currentPresentationId: run.currentPresentationId,
      lastObservationIndex: run.lastObservationIndex,
      goalCurrent: run.goalCurrent,
      goalAchievedEver: run.goalAchievedEver,
      commitmentState: run.commitmentState,
      endingStatus: run.endingStatus,
      qualityStatus: run.qualityStatus,
      disposition: run.disposition,
      technicalReason: run.technicalReason,
      startedAt: run.startedAt,
      endedAt: run.endedAt,
    }))),
    "derived_measures.csv": csv(measureRows),
    "survey_responses.csv": csv(responseRows),
    "facet_scores.csv": csv(facetRows),
    "familiarity_responses.csv": csv(familiarityRows),
    "observations.jsonl": observationRows.map((row) => JSON.stringify(row.observation)).join("\n") + (observationRows.length ? "\n" : ""),
    "presentation_evidence.jsonl": evidenceJsonl,
    "workflow-codebook.json": JSON.stringify(workflowCodebook, null, 2),
    "action-codebook.json": JSON.stringify(actionCodebook, null, 2),
    "information-unit-codebook.json": JSON.stringify(informationCodebook, null, 2),
    "measure-codebook.json": JSON.stringify(measureCodebook, null, 2),
    "quality-and-exclusion-summary.csv": csv(qualityRows),
  };
  const checksums = Object.fromEntries(Object.entries(textFiles).map(([name, value]) => [name, sha256(value)]));
  const manifest = {
    applicationVersion: "0.2.0-three-workflow-foundation",
    exportVersion: parsed.data.exportVersion,
    exportScope: parsed.data.scope,
    generatedAt: new Date().toISOString(),
    cohort: { id: cohort.id, name: cohort.name, phase: cohort.phase, status: cohort.status, surveyMode: cohort.surveyMode },
    consentVersionId: cohort.consentContentId,
    workflowVersions: cohort.workflowVersions,
    observationSchemaVersions: Object.fromEntries(WORKFLOW_IDS.map((id) => [id, workflowRegistry.get(id)!.metadata.observationSchemaVersion])),
    derivationVersions: Object.fromEntries(WORKFLOW_IDS.map((id) => [id, workflowRegistry.get(id)!.metadata.derivationVersion])),
    scoringVersions: ["gendermag-facet-survey-2024"],
    checksums,
    secretsExcluded: ["access_code_hash", "study_code", "session_cookie", "authentication_credentials", "supabase_secrets", "ip_address"],
  };
  const files: Record<string, Uint8Array> = {
    "manifest.json": strToU8(JSON.stringify(manifest, null, 2)),
    ...Object.fromEntries(Object.entries(textFiles).map(([name, value]) => [name, strToU8(value)])),
  };
  await db.insert(transferRecords).values({
    cohortId: cohort.id,
    kind: `${parsed.data.scope}_versioned_zip_export`,
    status: "completed",
    manifest,
  });
  const archive = zipSync(files, { level: 6 });
  const filename = `human-workflow-study-${cohort.phase}-${cohort.id}-${parsed.data.exportVersion}.zip`;
  return new Response(archive, { headers: { "content-type": "application/zip", "content-disposition": `attachment; filename="${filename}"`, "cache-control": "no-store" } });
}
