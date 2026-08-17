import { and, eq, isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import { cohorts, contentVersions, facetScores, participants, surveyResponses, workflowRuns } from "@/db/schema";
import { assertSameOrigin } from "@/lib/study/request-security";
import { participantSession } from "@/lib/study/session";
import { facetSums, scoreSurveyItems, surveyResponseSchema, VALIDATED_FACET_SCORING_MAP } from "@/lib/study/survey";

const inputSchema = z.object({ version: z.string().min(1).max(80), responses: surveyResponseSchema });

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = inputSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_survey" }, { status: 400 });
  const db = database();
  const [participant] = await db.select({ stage: participants.currentStage, surveyMode: cohorts.surveyMode }).from(participants)
    .innerJoin(cohorts, eq(participants.cohortId, cohorts.id)).where(eq(participants.id, session.participantId)).limit(1);
  if (!participant || participant.stage !== "survey" || participant.surveyMode !== "native") return NextResponse.json({ error: "survey_not_available" }, { status: 409 });
  const runs = await db.select({ disposition: workflowRuns.disposition }).from(workflowRuns)
    .where(eq(workflowRuns.participantId, session.participantId));
  if (runs.length !== 3 || runs.some((run) => run.disposition === "active")) {
    return NextResponse.json({ error: "three_closed_workflows_required" }, { status: 409 });
  }
  const [instrument] = await db.select({ body: contentVersions.body }).from(contentVersions)
    .where(and(
      eq(contentVersions.kind, "gendermag_survey"),
      eq(contentVersions.version, parsed.data.version),
      isNotNull(contentVersions.approvedAt),
    )).limit(1);
  let approvedItems: unknown = null;
  try { approvedItems = JSON.parse(instrument?.body ?? "null"); } catch { approvedItems = null; }
  if (!Array.isArray(approvedItems) || approvedItems.length !== 20) {
    return NextResponse.json({ error: "approved_survey_version_required" }, { status: 409 });
  }
  const scored = scoreSurveyItems(parsed.data.responses);
  const sums = facetSums(parsed.data.responses, VALIDATED_FACET_SCORING_MAP);
  await db.transaction(async (tx) => {
    await tx.insert(surveyResponses).values(parsed.data.responses.map((rawResponse, index) => ({
      participantId: session.participantId,
      itemOrdinal: index + 1,
      rawResponse,
      scoredResponse: scored[index],
      sourceMode: "native" as const,
    })));
    await tx.insert(facetScores).values(Object.entries(sums).map(([facetId, sum]) => ({
      participantId: session.participantId,
      facetId,
      sum,
      scoringVersion: "gendermag-facet-survey-2024",
    })));
    await tx.update(participants).set({ currentStage: "familiarity" }).where(eq(participants.id, session.participantId));
  });
  return NextResponse.json({ next: "/study/familiarity" });
}
