import { and, eq, isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import { contentVersions, familiarityResponses, participants } from "@/db/schema";
import { assertSameOrigin } from "@/lib/study/request-security";
import { participantSession } from "@/lib/study/session";

const inputSchema = z.object({
  version: z.string().min(1).max(80),
  responses: z.record(z.string().min(1).max(100), z.string().min(1).max(500)).refine((value) => Object.keys(value).length > 0 && Object.keys(value).length <= 50),
});

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = inputSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_familiarity_inventory" }, { status: 400 });
  const db = database();
  const [participant] = await db.select({ stage: participants.currentStage }).from(participants).where(eq(participants.id, session.participantId)).limit(1);
  if (!participant || participant.stage !== "familiarity") return NextResponse.json({ error: "familiarity_not_available" }, { status: 409 });
  const [instrument] = await db.select({ body: contentVersions.body }).from(contentVersions)
    .where(and(
      eq(contentVersions.kind, "familiarity_inventory"),
      eq(contentVersions.version, parsed.data.version),
      isNotNull(contentVersions.approvedAt),
    )).limit(1);
  let items: Array<{ id: string; options: string[] }> = [];
  try {
    const candidate = JSON.parse(instrument?.body ?? "[]") as unknown;
    if (Array.isArray(candidate)) items = candidate as Array<{ id: string; options: string[] }>;
  } catch { items = []; }
  const responseIds = Object.keys(parsed.data.responses).sort();
  const itemIds = items.map((item) => item.id).sort();
  const validInstrument = items.length > 0 && items.every((item) =>
    typeof item.id === "string" && Array.isArray(item.options) && item.options.includes(parsed.data.responses[item.id]),
  );
  if (!validInstrument || JSON.stringify(responseIds) !== JSON.stringify(itemIds)) {
    return NextResponse.json({ error: "approved_familiarity_version_required" }, { status: 409 });
  }
  await db.transaction(async (tx) => {
    await tx.insert(familiarityResponses).values(Object.entries(parsed.data.responses).map(([itemId, response]) => ({
      participantId: session.participantId,
      itemId,
      response: { value: response, instrumentVersion: parsed.data.version },
    })));
    await tx.update(participants).set({ currentStage: "complete", completedAt: new Date() }).where(eq(participants.id, session.participantId));
  });
  return NextResponse.json({ next: "/study/completion" });
}
