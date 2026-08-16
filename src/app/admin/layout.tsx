import { redirect } from "next/navigation";
import { requireResearcher } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const configured = Boolean(
    process.env.ALLOW_UNAUTHENTICATED_RESEARCH_PREVIEW !== "1" &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  if (configured) {
    try { await requireResearcher(); }
    catch { redirect("/researcher-login"); }
  }
  return children;
}
