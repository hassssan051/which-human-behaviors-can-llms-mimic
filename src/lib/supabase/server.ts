import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function supabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase public environment variables are required");
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (values) => {
        for (const { name, value, options } of values) store.set(name, value, options);
      },
    },
  });
}

export async function requireResearcher() {
  const client = await supabaseServerClient();
  const { data: { user }, error } = await client.auth.getUser();
  const allowed = new Set((process.env.RESEARCHER_EMAIL_ALLOWLIST ?? "").split(",").map((item) => item.trim().toLowerCase()).filter(Boolean));
  if (error || !user?.email || !allowed.has(user.email.toLowerCase())) throw new Error("Researcher authentication required");
  return user;
}
