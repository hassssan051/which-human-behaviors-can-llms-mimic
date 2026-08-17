import { and, eq, inArray, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import { cohortClassifications, cohorts, facetScores, participants } from "@/db/schema";
import { requireResearcher } from "@/lib/supabase/server";
import { classifyAgainstMedian, median } from "@/lib/study/survey";
import { assertSameOrigin } from "@/lib/study/request-security";

const inputSchema = z.object({ cohortId: z.string().uuid() });
const FACETS = ["selfEfficacy", "motivations", "learning", "informationProcessing", "technologyRisk"] as const;

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  try { await requireResearcher(); }
  catch { return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  const parsed = inputSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  try {
    const result = await database().transaction(async (tx) => {
      await tx.update(cohorts).set({ name: sql`${cohorts.name}` }).where(eq(cohorts.id, parsed.data.cohortId));
      const [cohort] = await tx.select().from(cohorts).where(eq(cohorts.id, parsed.data.cohortId)).limit(1);
      if (!cohort || cohort.lockedAt) throw new Error("Cohort is missing or already locked");
      const members = await tx.select({ id: participants.id }).from(participants).where(and(eq(participants.cohortId, cohort.id), eq(participants.active, true)));
      if (!members.length) throw new Error("A cohort cannot be locked without participants");
      const sums = await tx.select().from(facetScores).where(inArray(facetScores.participantId, members.map((member) => member.id)));
      const grouped = new Map<string, Map<string, number>>();
      for (const member of members) grouped.set(member.id, new Map());
      for (const row of sums) grouped.get(row.participantId)?.set(row.facetId, row.sum);
      for (const [participantId, values] of grouped) for (const facet of FACETS) if (!values.has(facet)) throw new Error(`Participant ${participantId} is missing ${facet}`);
      const medians = Object.fromEntries(FACETS.map((facet) => [facet, median(members.map((member) => grouped.get(member.id)!.get(facet)!))]));
      const classifications = Object.fromEntries(members.map((member) => [member.id, Object.fromEntries(FACETS.map((facet) => [facet, classifyAgainstMedian(grouped.get(member.id)!.get(facet)!, medians[facet])]))]));
      const now = new Date();
      await tx.update(cohorts).set({ lockedAt: now, status: "locked" }).where(eq(cohorts.id, cohort.id));
      await tx.insert(cohortClassifications).values({ cohortId: cohort.id, revision: 1, medians, classifications });
      return { lockedAt: now.toISOString(), medians, participantCount: members.length };
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "lock_failed" }, { status: 409 });
  }
}
