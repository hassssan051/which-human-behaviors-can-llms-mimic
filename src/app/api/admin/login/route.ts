import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServerClient } from "@/lib/supabase/server";
import { assertSameOrigin } from "@/lib/study/request-security";

const schema = z.object({ email: z.string().email(), password: z.string().min(8) });

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const allowed = new Set((process.env.RESEARCHER_EMAIL_ALLOWLIST ?? "").split(",").map((item) => item.trim().toLowerCase()).filter(Boolean));
  if (!allowed.has(parsed.data.email.toLowerCase())) return NextResponse.json({ error: "not_allowed" }, { status: 403 });
  const client = await supabaseServerClient();
  const { error } = await client.auth.signInWithPassword(parsed.data);
  if (error) return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
  return NextResponse.json({ ok: true });
}
