import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { executeReferenceFixture } from "@/workflows/core/fixtures";
import { getWorkflowModule, isWorkflowId } from "@/workflows/core/registry";

export default async function WorkflowFixturePage({ params }: { params: Promise<{ workflowId: string }> }) {
  const { workflowId } = await params;
  if (!isWorkflowId(workflowId)) notFound();
  const workflowModule = getWorkflowModule(workflowId);
  const results = workflowModule.referenceFixtures.map((fixture) => ({ fixture, result: executeReferenceFixture(workflowModule, fixture) }));
  const passed = results.filter(({ result }) => result.passed).length;
  return <main className="page">
    <span className="eyebrow">Frozen reference traces</span>
    <h1>{workflowModule.metadata.title}</h1>
    <p className="lead">{passed} of {results.length} frozen conformance fixtures pass against workflow version {workflowModule.metadata.workflowVersion}.</p>
    <div className="fixture-list">{results.map(({ fixture, result }) => <Card className="panel" key={fixture.id}><div className="status-line"><div><span className="eyebrow">{fixture.id}</span><h2>{fixture.purpose}</h2></div><Badge variant={result.passed ? "default" : "destructive"}>{result.passed ? "Pass" : "Fail"}</Badge></div>{result.errors.length > 0 && <pre className="fail">{result.errors.join("\n")}</pre>}<details><summary>State / exposure trace</summary><pre>{JSON.stringify({ stateIds: result.stateIds, exposureIds: result.exposureIds }, null, 2)}</pre></details></Card>)}</div>
  </main>;
}
