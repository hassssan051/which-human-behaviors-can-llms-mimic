import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { C03Collected } from "@/components/c03/C03Preview";
import { participantSession } from "@/lib/study/session";
import { database } from "@/db/client";
import { consents } from "@/db/schema";

export default async function CollectedC03Page() {
  const session = await participantSession();
  if (!session) redirect("/study");
  const consent = await database().select({ id: consents.id }).from(consents).where(eq(consents.participantId, session.participantId)).limit(1);
  if (!consent.length) redirect("/study/consent");
  return <C03Collected />;
}
