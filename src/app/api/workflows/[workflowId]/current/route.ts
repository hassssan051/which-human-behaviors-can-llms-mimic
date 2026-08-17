import { NextResponse } from "next/server";
import { participantSession } from "@/lib/study/session";
import { currentWorkflow } from "@/lib/study/workflow-execution";

export async function GET(request: Request, { params }: { params: Promise<{ workflowId: string }> }) {
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const tabNonce = new URL(request.url).searchParams.get("tabNonce");
  if (!tabNonce) return NextResponse.json({ error: "tab_nonce_required" }, { status: 400 });
  try {
    const { workflowId } = await params;
    const current = await currentWorkflow(session.participantId, workflowId, tabNonce);
    return current ? NextResponse.json(current) : NextResponse.json({ error: "run_not_found" }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "current_failed" }, { status: 409 });
  }
}
