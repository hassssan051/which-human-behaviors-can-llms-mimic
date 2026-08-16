import Link from "next/link";
import { ArrowRight, CheckCircle2, LockKeyhole } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const workflows = ["C03", "C04", "C08", "C18", "C19", "C20"];

export default function Home() {
  return (
    <main className="page">
      <span className="eyebrow">Study application</span>
      <h1>Human workflow data collection</h1>
      <p className="lead">
        A deliberately narrow research application for six fixed web-usability workflows. C03 is available for researcher testing; the remaining modules are held until their exact specifications are frozen.
      </p>
      <div className="grid three" style={{ marginTop: 34 }}>
        {workflows.map((workflow) => {
          const ready = workflow === "C03";
          return (
            <Card className="status-card" key={workflow}>
              <CardHeader className="status-line"><CardTitle>{workflow}</CardTitle><Badge variant={ready ? "default" : "secondary"}>{ready ? "Testing" : "Blocked"}</Badge></CardHeader>
              <CardContent className="muted">
                {ready ? "Plan selection: state machine, observations, measures, and fixtures implemented." : "Awaiting exact interaction, observation, coding, derivation, and reference-trace specifications."}
              </CardContent>
              <CardFooter className="status-card-footer">
              {ready ? (
                <Button asChild><Link href="/admin/preview/c03">Open C03 preview <ArrowRight /></Link></Button>
              ) : (
                <Button variant="outline" disabled><LockKeyhole /> Not implementable</Button>
              )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
      <Card className="panel boundary-card" style={{ marginTop: 24 }}>
        <div className="status-line"><h2>Implementation boundary</h2><CheckCircle2 color="#067647" /></div>
        <p className="muted">This build collects human semantic action traces only. LLM profiles, screenshots, prompting, API calls, and model execution are intentionally outside this application.</p>
      </Card>
      <p style={{ marginTop: 24 }}><Button variant="outline" size="lg" asChild><Link href="/study/practice">Run participant practice and C03 demo <ArrowRight /></Link></Button></p>
    </main>
  );
}
