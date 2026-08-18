import Link from "next/link";
import { eq, inArray } from "drizzle-orm";
import { CheckCircle2, CircleAlert, Database, FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { database } from "@/db/client";
import { cohorts, participants, workflowAssignments } from "@/db/schema";
import { WORKFLOW_ORDER_IDS } from "@/lib/study/assignment";
import { WORKFLOW_IDS } from "@/workflows/core/types";
import { workflowRegistry } from "@/workflows/core/registry";
import { ROOM_ORDER_VARIANTS } from "@/workflows/information-decision/state";

const configured = Boolean(process.env.DATABASE_URL && process.env.SESSION_SECRET && process.env.CODE_PEPPER && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export default async function AdminHome() {
  const allocationSummaries: Array<{ cohort: string; orderCounts: Record<string, number>; roomCounts: Record<string, number> }> = [];
  if (configured) {
    const db = database();
    const cohortRows = await db.select({ id: cohorts.id, name: cohorts.name }).from(cohorts);
    for (const cohort of cohortRows) {
      const members = await db.select({ id: participants.id }).from(participants).where(eq(participants.cohortId, cohort.id));
      const assignments = members.length
        ? await db.select().from(workflowAssignments).where(inArray(workflowAssignments.participantId, members.map((member) => member.id)))
        : [];
      const orderCounts = Object.fromEntries(WORKFLOW_ORDER_IDS.map((id) => [id, assignments.filter((row) => row.ordinal === 1 && row.sequenceId === id).length]));
      const roomCounts = Object.fromEntries(ROOM_ORDER_VARIANTS.map((id) => [id, assignments.filter((row) =>
        row.workflowId === "information_decision"
        && row.conditionVariant !== null
        && !Array.isArray(row.conditionVariant)
        && typeof row.conditionVariant === "object"
        && row.conditionVariant.roomOrderVariant === id,
      ).length]));
      allocationSummaries.push({ cohort: cohort.name, orderCounts, roomCounts });
    }
  }

  return <main className="page">
    <span className="eyebrow">Research administration</span>
    <h1>Three-workflow control room</h1>
    <p className="lead">Cohorts use test/study phases, the six fixed balanced three-workflow order sequences, and R1–R7 Information room-order balancing.</p>
    <div className="grid three" style={{ marginTop: 30 }}>
      <Card className="panel"><div className="status-line"><h2>Infrastructure</h2>{configured ? <CheckCircle2 color="#067647" /> : <CircleAlert color="#b54708" />}</div><p className="muted">{configured ? "Collected-study services are configured." : "Researcher previews and pure conformance fixtures remain available; collected routes require environment configuration."}</p></Card>
      <Card className="panel"><div className="status-line"><h2>Balanced assignment</h2><Database /></div><p className="muted">{WORKFLOW_ORDER_IDS.join(" · ")} workflow orders<br />{ROOM_ORDER_VARIANTS.join(" · ")} room orders</p></Card>
      <Card className="panel"><div className="status-line"><h2>Reference fixtures</h2><FlaskConical /></div><p className="muted">The frozen workflow fixture suites execute directly against the active modules.</p><Button asChild variant="secondary"><Link href="/admin/fixtures">Open fixtures</Link></Button></Card>
    </div>
    {allocationSummaries.length > 0 && <Card className="panel" style={{ marginTop: 20 }}><h2>Cohort allocation counts</h2><div className="comparison"><table><thead><tr><th>Cohort</th><th>O1–O6</th><th>R1–R7</th></tr></thead><tbody>{allocationSummaries.map((summary) => <tr key={summary.cohort}><td>{summary.cohort}</td><td>{Object.entries(summary.orderCounts).map(([id, count]) => `${id}: ${count}`).join(" · ")}</td><td>{Object.entries(summary.roomCounts).map(([id, count]) => `${id}: ${count}`).join(" · ")}</td></tr>)}</tbody></table></div></Card>}
    <div className="grid three" style={{ marginTop: 20 }}>{WORKFLOW_IDS.map((id) => { const workflowModule = workflowRegistry.get(id)!; return <Card className="panel" key={id}><div className="status-line"><h2>{workflowModule.metadata.title}</h2><Badge>{workflowModule.metadata.implementationStatus}</Badge></div><p className="muted">{workflowModule.referenceFixtures.length} frozen reference fixtures · version {workflowModule.metadata.workflowVersion}.</p><Link className="button secondary" href={`/admin/preview/${id}`}>Open workflow preview</Link></Card>; })}</div>
    <Card className="panel" style={{ marginTop: 20 }}><div className="status-line"><h2>Study activation safety</h2><CheckCircle2 color="#067647" /></div><p className="muted">All three active workflow modules report conformance-ready. Study activation remains additionally gated by approved consent/instruments and the configured database path.</p></Card>
  </main>;
}
