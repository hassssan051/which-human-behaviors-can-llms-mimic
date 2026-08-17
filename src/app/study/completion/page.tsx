import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { database } from "@/db/client";
import { participants } from "@/db/schema";
import { participantSession } from "@/lib/study/session";

export default async function CompletionPage() {
  const session = await participantSession();
  if (!session) redirect("/study");
  const [participant] = await database().select({ reference: participants.reference, stage: participants.currentStage }).from(participants).where(eq(participants.id, session.participantId)).limit(1);
  if (!participant || participant.stage !== "complete") redirect("/study");
  return <main className="page narrow"><Card className="panel ended"><CheckCircle2 size={36} color="#067647" /><h1>Study complete</h1><p>Thank you. Your non-secret completion reference is:</p><p className="completion-reference">{participant.reference}</p><p className="muted">This reference is not your study-code credential.</p></Card></main>;
}
