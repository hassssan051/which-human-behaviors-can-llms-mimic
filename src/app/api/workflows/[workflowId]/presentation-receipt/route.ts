import { NextResponse } from "next/server";
import { assertSameOrigin } from "@/lib/study/request-security";
import { participantSession } from "@/lib/study/session";
import { acceptPresentationReceipt } from "@/lib/study/workflow-execution";

export async function POST(request: Request, { params }: { params: Promise<{ workflowId: string }> }) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const { workflowId } = await params;
    return NextResponse.json(await acceptPresentationReceipt(session.participantId, workflowId, await request.json()));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "receipt_failed" }, { status: 409 });
  }
}
