import Link from "next/link";
import { ArrowRight, CheckCircle2, FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { WORKFLOW_IDS } from "@/workflows/core/types";
import { workflowRegistry } from "@/workflows/core/registry";

export default function Home() {
  return <main className="page">
    <span className="eyebrow">Human data-collection application</span>
    <h1>Three frozen workflow instruments</h1>
    <p className="lead">The Course / Configuration, Information / Decision, and Troubleshooting / Recovery workflows are implemented against the shared frozen observation contract and reference-trace suite.</p>
    <div className="grid three" style={{ marginTop: 34 }}>
      {WORKFLOW_IDS.map((workflowId) => {
        const workflowModule = workflowRegistry.get(workflowId)!;
        return <Card className="status-card" key={workflowId}>
          <CardHeader className="status-line"><CardTitle><h2>{workflowModule.metadata.title}</h2></CardTitle><Badge>Conformance ready</Badge></CardHeader>
          <CardContent className="muted">Version {workflowModule.metadata.workflowVersion} · {workflowModule.referenceFixtures.length} frozen conformance fixtures.</CardContent>
          <CardFooter className="status-card-footer"><Button asChild variant="outline"><Link href={`/admin/preview/${workflowId}`}>Open researcher preview <ArrowRight /></Link></Button></CardFooter>
        </Card>;
      })}
    </div>
    <Card className="panel boundary-card" style={{ marginTop: 24 }}><div className="status-line"><h2>Application boundary</h2><CheckCircle2 color="#067647" /></div><p className="muted">This application supports pseudonymous human study collection only. It contains no model APIs, agent execution, prompting, facet inference, or behavioral-fidelity calculation.</p></Card>
    <p style={{ marginTop: 24 }}><Button asChild size="lg"><Link href="/study">Participant study-code entry <ArrowRight /></Link></Button> <Button asChild variant="outline" size="lg"><Link href="/admin/fixtures"><FlaskConical /> Reference fixtures</Link></Button></p>
  </main>;
}
