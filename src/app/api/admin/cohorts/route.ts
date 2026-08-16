import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import { cohorts } from "@/db/schema";
import { requireResearcher } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  phase: z.enum(["test", "pilot", "confirmatory"]),
  surveyMode: z.enum(["native", "external"]),
  consentContentId: z.string().uuid().optional(),
  debriefContentId: z.string().uuid().optional(),
});

export async function POST(request: Request) {
  try { await requireResearcher(); }
  catch { return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request", issues: parsed.error.issues }, { status: 400 });
  if (parsed.data.phase !== "test" && (!parsed.data.consentContentId || !parsed.data.debriefContentId)) {
    return NextResponse.json({ error: "pilot_confirmatory_require_approved_content_versions" }, { status: 409 });
  }
  const [cohort] = await database().insert(cohorts).values(parsed.data).returning();
  return NextResponse.json(cohort, { status: 201 });
}
