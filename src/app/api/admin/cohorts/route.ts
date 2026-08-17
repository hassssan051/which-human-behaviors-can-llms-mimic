import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import { cohorts } from "@/db/schema";
import { assertSameOrigin } from "@/lib/study/request-security";
import { requireResearcher } from "@/lib/supabase/server";
import { workflowRegistry } from "@/workflows/core/registry";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  phase: z.enum(["test", "study"]),
  surveyMode: z.enum(["native", "external"]),
  consentContentId: z.string().uuid().optional(),
  workflowVersions: z.object({
    course_configuration: z.string().min(1).max(80),
    information_decision: z.string().min(1).max(80),
    troubleshooting_recovery: z.string().min(1).max(80),
  }).optional(),
});

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  try { await requireResearcher(); }
  catch { return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request", issues: parsed.error.issues }, { status: 400 });
  const workflowVersions = parsed.data.workflowVersions ?? {
    course_configuration: workflowRegistry.get("course_configuration")!.metadata.workflowVersion,
    information_decision: workflowRegistry.get("information_decision")!.metadata.workflowVersion,
    troubleshooting_recovery: workflowRegistry.get("troubleshooting_recovery")!.metadata.workflowVersion,
  };
  const [cohort] = await database().insert(cohorts).values({ ...parsed.data, workflowVersions }).returning();
  return NextResponse.json(cohort, { status: 201 });
}
