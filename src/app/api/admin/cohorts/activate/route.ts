import { and, eq, inArray, isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import { cohorts, contentVersions } from "@/db/schema";
import { assertSameOrigin } from "@/lib/study/request-security";
import { requireResearcher } from "@/lib/supabase/server";
import { allWorkflowsConformanceReady } from "@/workflows/core/registry";

const inputSchema = z.object({ cohortId: z.string().uuid() });

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  try { await requireResearcher(); }
  catch { return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  const parsed = inputSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const db = database();
  const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, parsed.data.cohortId)).limit(1);
  if (!cohort || cohort.status !== "draft") return NextResponse.json({ error: "cohort_missing_or_not_draft" }, { status: 409 });
  if (cohort.phase === "study") {
    if (!allWorkflowsConformanceReady(cohort.workflowVersions)) {
      return NextResponse.json({ error: "all_three_workflows_must_be_conformance_ready" }, { status: 409 });
    }
    if (!cohort.consentContentId) return NextResponse.json({ error: "approved_consent_required" }, { status: 409 });
    const [consent] = await db.select({ id: contentVersions.id }).from(contentVersions)
      .where(and(eq(contentVersions.id, cohort.consentContentId), isNotNull(contentVersions.approvedAt))).limit(1);
    if (!consent) return NextResponse.json({ error: "approved_consent_required" }, { status: 409 });
    const requiredInstrumentKinds = cohort.surveyMode === "native"
      ? ["gendermag_survey", "familiarity_inventory"]
      : ["familiarity_inventory"];
    const instruments = await db.select({ kind: contentVersions.kind }).from(contentVersions)
      .where(and(inArray(contentVersions.kind, requiredInstrumentKinds), isNotNull(contentVersions.approvedAt)));
    const approvedKinds = new Set(instruments.map((instrument) => instrument.kind));
    if (requiredInstrumentKinds.some((kind) => !approvedKinds.has(kind))) {
      return NextResponse.json({ error: "approved_participant_instruments_required" }, { status: 409 });
    }
  }
  const now = new Date();
  const [activated] = await db.update(cohorts).set({ status: "active", activatedAt: now }).where(eq(cohorts.id, cohort.id)).returning();
  return NextResponse.json(activated);
}
