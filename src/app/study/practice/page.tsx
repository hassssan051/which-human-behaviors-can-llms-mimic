import { PracticeTask } from "@/components/study/PracticeTask";
import { participantSession } from "@/lib/study/session";

export default async function PracticePage() {
  const session = await participantSession();
  return <PracticeTask nextHref={session ? "/study/workflow/c03" : "/study/demo/c03"} />;
}
