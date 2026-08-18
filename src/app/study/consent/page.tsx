import { and, eq, isNotNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { database } from "@/db/client";
import { cohorts, contentVersions } from "@/db/schema";
import { participantSession } from "@/lib/study/session";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export default async function ConsentPage() {
  const session = await participantSession();
  if (!session) redirect("/study");
  const [record] = await database().select({ id: contentVersions.id, version: contentVersions.version, body: contentVersions.body })
    .from(cohorts).innerJoin(contentVersions, eq(cohorts.consentContentId, contentVersions.id))
    .where(and(eq(cohorts.id, session.cohortId), isNotNull(contentVersions.approvedAt))).limit(1);
  if (!record) return <main className="page narrow"><section className="card panel"><h1>Study not yet available</h1><p className="muted">The approved consent version has not been activated for this cohort. No workflow data has been collected.</p></section></main>;
  return <main className="page narrow"><span className="eyebrow">Consent · version {record.version}</span><h1>Before you begin</h1><section className="card panel"><div style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{record.body}</div><form action="/api/participant/consent" method="post" style={{ marginTop: 24 }}><input type="hidden" name="contentVersionId" value={record.id} /><label style={{ display: "flex", gap: 10, alignItems: "start" }}><Checkbox required name="accepted" value="yes" /> <span>I have read this information and consent to participate.</span></label><Button type="submit" style={{ marginTop: 18 }}>Continue to practice</Button></form></section></main>;
}
