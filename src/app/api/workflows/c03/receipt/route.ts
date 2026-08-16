import { NextResponse } from "next/server";
import { participantSession } from "@/lib/study/session";
import { acceptC03Receipt } from "@/lib/study/c03-server";

export async function POST(request: Request) {
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try { return NextResponse.json(await acceptC03Receipt(session.participantId, await request.json())); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "receipt_failed" }, { status: 409 }); }
}
