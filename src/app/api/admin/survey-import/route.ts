import { and, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import { cohorts, facetScores as facetScoreRows, participants, surveyResponses, transferRecords } from "@/db/schema";
import { requireResearcher } from "@/lib/supabase/server";
import { scoreSurveyItems, validateSurveyImportCsv } from "@/lib/study/survey";
import { assertSameOrigin } from "@/lib/study/request-security";

const inputSchema = z.object({ cohortId: z.string().uuid(), csv: z.string().min(1), dryRun: z.boolean().default(true) });

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  try { await requireResearcher(); }
  catch { return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  const parsed = inputSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request", issues: parsed.error.issues }, { status: 400 });
  const validation = validateSurveyImportCsv(parsed.data.csv);
  const db = database();
  const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, parsed.data.cohortId)).limit(1);
  if (!cohort || cohort.surveyMode !== "external" || cohort.status === "locked") validation.errors.push("Cohort must exist, be unlocked, and use external survey mode");
  const references = validation.rows.map((row) => row.participantReference);
  const members = references.length ? await db.select({ id: participants.id, reference: participants.reference }).from(participants)
    .where(and(eq(participants.cohortId, parsed.data.cohortId), inArray(participants.reference, references))) : [];
  const byReference = new Map(members.map((member) => [member.reference, member.id]));
  for (const reference of references) if (!byReference.has(reference)) validation.errors.push(`Unknown participant_reference ${reference}`);
  const participantIds = members.map((member) => member.id);
  if (participantIds.length) {
    const existing = await db.select({ participantId: surveyResponses.participantId }).from(surveyResponses).where(inArray(surveyResponses.participantId, participantIds));
    for (const participantId of new Set(existing.map((row) => row.participantId))) validation.errors.push(`Survey already exists for participant ${participantId}`);
  }
  if (validation.errors.length) return NextResponse.json({ valid: false, errors: validation.errors }, { status: 422 });
  if (parsed.data.dryRun) return NextResponse.json({ valid: true, rowCount: validation.rows.length, committed: false });
  const importId = await db.transaction(async (tx) => {
    const [transfer] = await tx.insert(transferRecords).values({ cohortId: parsed.data.cohortId, kind: "external_survey_import", status: "committed", manifest: { rows: validation.rows.length, headersValidated: true } }).returning({ id: transferRecords.id });
    for (const row of validation.rows) {
      const participantId = byReference.get(row.participantReference)!;
      const scored = scoreSurveyItems(row.responses);
      await tx.insert(surveyResponses).values(row.responses.map((rawResponse, index) => ({ participantId, itemOrdinal: index + 1, rawResponse, scoredResponse: scored[index], sourceMode: "external" as const, importId: transfer.id })));
      await tx.insert(facetScoreRows).values(Object.entries(row.sums).map(([facetId, sum]) => ({ participantId, facetId, sum, scoringVersion: "gendermag-facet-survey-2024" })));
      await tx.update(participants).set({ active: true }).where(eq(participants.id, participantId));
    }
    return transfer.id;
  });
  return NextResponse.json({ valid: true, rowCount: validation.rows.length, committed: true, importId });
}
