import { asc, eq, inArray } from "drizzle-orm";
import { strToU8, zipSync } from "fflate";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import {
  cohortClassifications, cohorts, consents, derivedMeasures, facetSums, familiarityResponses,
  participants, semanticEvents, surveyResponses, transferRecords, workflowAssignments, workflowRuns,
} from "@/db/schema";
import { requireResearcher } from "@/lib/supabase/server";
import { c03Module } from "@/workflows/c03/module";

const inputSchema = z.object({ cohortId: z.string().uuid(), exportVersion: z.string().min(1).max(40).default("1.0.0") });

function csv(rows: Array<Record<string, unknown>>) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const cell = (value: unknown) => {
    const text = value === null || value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return `${headers.join(",")}\n${rows.map((row) => headers.map((header) => cell(row[header])).join(",")).join("\n")}\n`;
}

export async function POST(request: Request) {
  try { await requireResearcher(); }
  catch { return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  const parsed = inputSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const db = database();
  const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, parsed.data.cohortId)).limit(1);
  if (!cohort) return NextResponse.json({ error: "cohort_not_found" }, { status: 404 });
  const participantRows = await db.select({
    participantId: participants.id, participantReference: participants.reference, active: participants.active,
    issuedAt: participants.issuedAt, withdrawnAt: participants.withdrawnAt,
  }).from(participants).where(eq(participants.cohortId, cohort.id));
  const participantIds = participantRows.map((row) => row.participantId);
  const assignmentRows = participantIds.length ? await db.select().from(workflowAssignments).where(inArray(workflowAssignments.participantId, participantIds)) : [];
  const runRows = participantIds.length ? await db.select().from(workflowRuns).where(inArray(workflowRuns.participantId, participantIds)) : [];
  const runIds = runRows.map((row) => row.id);
  const measureRows = runIds.length ? await db.select().from(derivedMeasures).where(inArray(derivedMeasures.runId, runIds)) : [];
  const eventRows = runIds.length ? await db.select().from(semanticEvents).where(inArray(semanticEvents.runId, runIds)).orderBy(asc(semanticEvents.runId), asc(semanticEvents.sequence)) : [];
  const responseRows = participantIds.length ? await db.select().from(surveyResponses).where(inArray(surveyResponses.participantId, participantIds)) : [];
  const facetRows = participantIds.length ? await db.select().from(facetSums).where(inArray(facetSums.participantId, participantIds)) : [];
  const familiarityRows = participantIds.length ? await db.select().from(familiarityResponses).where(inArray(familiarityResponses.participantId, participantIds)) : [];
  const consentRows = participantIds.length ? await db.select().from(consents).where(inArray(consents.participantId, participantIds)) : [];
  const classificationRows = await db.select().from(cohortClassifications).where(eq(cohortClassifications.cohortId, cohort.id));
  const manifest = {
    exportVersion: parsed.data.exportVersion,
    generatedAt: new Date().toISOString(),
    cohort: { id: cohort.id, name: cohort.name, phase: cohort.phase, surveyMode: cohort.surveyMode, lockedAt: cohort.lockedAt },
    contentVersions: { consentContentId: cohort.consentContentId, debriefContentId: cohort.debriefContentId },
    workflowVersions: [...new Set(assignmentRows.map((row) => `${row.workflowId}:${row.workflowVersion}`))],
    counts: { participants: participantRows.length, assignments: assignmentRows.length, runs: runRows.length, events: eventRows.length, measures: measureRows.length },
    exclusionsPreserved: true,
    secretsExcluded: ["access_code_hash", "access_code", "session_secret", "code_pepper", "database_credentials"],
  };
  const jsonl = eventRows.map((row) => JSON.stringify(row)).join("\n") + (eventRows.length ? "\n" : "");
  const files: Record<string, Uint8Array> = {
    "manifest.json": strToU8(JSON.stringify(manifest, null, 2)),
    "participants.csv": strToU8(csv(participantRows)),
    "assignments.csv": strToU8(csv(assignmentRows)),
    "runs.csv": strToU8(csv(runRows.map((row) => ({
      id: row.id, participantId: row.participantId, assignmentId: row.assignmentId,
      workflowId: row.workflowId, workflowVersion: row.workflowVersion, schemaVersion: row.schemaVersion,
      representationVersion: row.representationVersion, currentPresentationId: row.currentPresentationId,
      lastSequence: row.lastSequence, disposition: row.disposition, exclusionReason: row.exclusionReason,
      startedAt: row.startedAt, endedAt: row.endedAt,
    })))),
    "measures.csv": strToU8(csv(measureRows)),
    "survey_responses.csv": strToU8(csv(responseRows)),
    "facet_sums.csv": strToU8(csv(facetRows)),
    "familiarity.csv": strToU8(csv(familiarityRows)),
    "consents.csv": strToU8(csv(consentRows)),
    "cohort_classifications.csv": strToU8(csv(classificationRows)),
    "semantic_traces.jsonl": strToU8(jsonl),
    "codebooks/c03-events.json": strToU8(JSON.stringify(c03Module.observationManifest, null, 2)),
    "codebooks/value-status.json": strToU8(JSON.stringify(["observed", "not_applicable", "technical_invalid", "trace_invalid", "pending"], null, 2)),
  };
  await db.insert(transferRecords).values({ cohortId: cohort.id, kind: "versioned_zip_export", status: "completed", manifest });
  const archive = zipSync(files, { level: 6 });
  const filename = `human-workflow-study-${cohort.phase}-${cohort.id}-${parsed.data.exportVersion}.zip`;
  return new Response(archive, { headers: { "content-type": "application/zip", "content-disposition": `attachment; filename="${filename}"`, "cache-control": "no-store" } });
}
