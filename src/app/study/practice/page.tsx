import { PracticeTask } from "@/components/study/PracticeTask";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { database } from "@/db/client";
import { consents, participants } from "@/db/schema";
import { participantSession } from "@/lib/study/session";

export default async function PracticePage() {
  const session = await participantSession();
  if (!session) redirect("/study");
  const [record] = await database().select({ consentId: consents.id, stage: participants.currentStage }).from(participants)
    .leftJoin(consents, eq(consents.participantId, participants.id))
    .where(eq(participants.id, session.participantId)).limit(1);
  if (!record?.consentId) redirect("/study/consent");
  if (record.stage !== "practice") redirect("/study");
  return <PracticeTask />;
}
