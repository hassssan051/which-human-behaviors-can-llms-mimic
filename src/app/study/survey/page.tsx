import { and, desc, eq, isNotNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { GenderMagSurveyForm, type SurveyItem } from "@/components/study/PostWorkflowQuestionnaires";
import { Card } from "@/components/ui/card";
import { database } from "@/db/client";
import { cohorts, contentVersions, participants } from "@/db/schema";
import { participantSession } from "@/lib/study/session";

export default async function SurveyPage() {
  const session = await participantSession();
  if (!session) redirect("/study");
  const [participant] = await database().select({ stage: participants.currentStage, surveyMode: cohorts.surveyMode }).from(participants)
    .innerJoin(cohorts, eq(participants.cohortId, cohorts.id)).where(eq(participants.id, session.participantId)).limit(1);
  if (!participant || participant.surveyMode !== "native") redirect("/study/familiarity");
  if (participant.stage !== "survey") redirect("/study");
  const [content] = await database().select().from(contentVersions)
    .where(and(eq(contentVersions.kind, "gendermag_survey"), isNotNull(contentVersions.approvedAt)))
    .orderBy(desc(contentVersions.approvedAt)).limit(1);
  let items: SurveyItem[] = [];
  try { items = JSON.parse(content?.body ?? "[]") as SurveyItem[]; } catch { items = []; }
  const valid = items.length === 20 && items.every((item) => typeof item.id === "string" && typeof item.prompt === "string");
  if (!content || !valid) return <main className="page narrow"><Card className="panel"><h1>Survey not available</h1><p className="muted">The approved, source-verified 20-item GenderMag survey wording has not been activated. No substitute wording is shown.</p></Card></main>;
  return <main className="page narrow"><span className="eyebrow">GenderMag Facet Survey · {content.version}</span><h1>Post-workflow survey</h1><p className="lead">Choose one response from 1 through 9 for every approved item.</p><GenderMagSurveyForm items={items} version={content.version} /></main>;
}
