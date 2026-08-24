import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { assertSameOrigin } from "@/lib/study/request-security";
import { participantSession } from "@/lib/study/session";
import { synchronizeWorkflowActions, WorkflowSyncIntegrityError } from "@/lib/study/workflow-execution";

export async function POST(request: Request, { params }: { params: Promise<{ workflowId: string }> }) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const { workflowId } = await params;
    return NextResponse.json(await synchronizeWorkflowActions(session.participantId, workflowId, await request.json()));
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: "invalid_sync_request" }, { status: 400 });
    if (error instanceof WorkflowSyncIntegrityError) return NextResponse.json({ error: error.message }, { status: 409 });
    return NextResponse.json({ error: "sync_failed" }, { status: 500 });
  }
}
