import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { executeSyntheticFixture } from "@/workflows/core/synthetic-fixture";
import { executeReferenceFixture } from "@/workflows/core/fixtures";
import { WORKFLOW_IDS } from "@/workflows/core/types";
import { workflowRegistry } from "@/workflows/core/registry";

export default function FixtureIndexPage() {
  const synthetic = executeSyntheticFixture();
  return <main className="page"><span className="eyebrow">Reference-fixture infrastructure</span><h1>Conformance fixtures</h1><Card className="panel boundary-card"><div className="status-line"><h2>Synthetic engine check</h2><Badge variant={synthetic.passed ? "default" : "destructive"}>{synthetic.passed ? "Pass" : "Fail"}</Badge></div><p className="muted">The generic engine executed a deterministic action and validated expected state, exposure, ending, and quality.</p>{synthetic.passed && <CheckCircle2 color="#067647" />}{!synthetic.passed && <pre>{synthetic.errors.join("\n")}</pre>}</Card><div className="grid three" style={{ marginTop: 20 }}>{WORKFLOW_IDS.map((id) => { const workflowModule = workflowRegistry.get(id)!; const results = workflowModule.referenceFixtures.map((fixture) => executeReferenceFixture(workflowModule, fixture)); const passing = results.filter((result) => result.passed).length; return <Card className="panel" key={id}><div className="status-line"><h2>{workflowModule.metadata.title}</h2><Badge variant={passing === results.length ? "default" : "destructive"}>{passing}/{results.length} pass</Badge></div><p className="muted">{workflowModule.referenceFixtures.length} frozen fixtures · {workflowModule.metadata.implementationStatus}</p><Link className="button secondary" href={`/admin/fixtures/${id}`}>Inspect fixture results</Link></Card>; })}</div></main>;
}
