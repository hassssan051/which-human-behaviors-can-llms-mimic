import { notFound } from "next/navigation";
import { WorkflowPreviewClient } from "@/components/admin/WorkflowPreviewClient";
import { getWorkflowModule, isWorkflowId } from "@/workflows/core/registry";

export default async function WorkflowPreviewPage({ params }: { params: Promise<{ workflowId: string }> }) {
  const { workflowId } = await params;
  if (!isWorkflowId(workflowId)) notFound();
  const workflowModule = getWorkflowModule(workflowId);
  return <main className="page preview-page">
    <span className="eyebrow">Researcher workflow preview</span>
    <h1>{workflowModule.metadata.title}</h1>
    <p className="lead">This preview executes the same pure state machine, canonical presentations, atomic coding, and derivation logic used by participant runs. Preview activity is not research data.</p>
    <WorkflowPreviewClient workflowId={workflowId} />
  </main>;
}
