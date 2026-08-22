import { createHmac } from "crypto";
import { sql } from "drizzle-orm";
import { database } from "@/db/client";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;

export function accessCodeLimiterKey(request: Request): string {
  const secret = process.env.RATE_LIMIT_SECRET ?? process.env.CODE_PEPPER;
  if (!secret) throw new Error("RATE_LIMIT_SECRET or CODE_PEPPER is required");
  const source = `${request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"}|${request.headers.get("user-agent") ?? "unknown"}`;
  return createHmac("sha256", secret).update(source).digest("hex");
}

export async function isAccessCodeRateLimited(keyHash: string, now = new Date()): Promise<boolean> {
  const result = await database().execute(sql`select failed_attempt_count, window_started_at from participant_login_rate_limits where key_hash = ${keyHash}`);
  const row = result[0] as { failed_attempt_count: number; window_started_at: Date } | undefined;
  return Boolean(row && now.getTime() - new Date(row.window_started_at).getTime() < WINDOW_MS && row.failed_attempt_count >= MAX_FAILURES);
}

export async function recordFailedAccessCodeAttempt(keyHash: string, now = new Date()): Promise<void> {
  const resetAt = new Date(now.getTime() - WINDOW_MS);
  await database().execute(sql`
    insert into participant_login_rate_limits (key_hash, window_started_at, failed_attempt_count, updated_at)
    values (${keyHash}, ${now}, 1, ${now})
    on conflict (key_hash) do update set
      window_started_at = case when participant_login_rate_limits.window_started_at < ${resetAt} then ${now} else participant_login_rate_limits.window_started_at end,
      failed_attempt_count = case when participant_login_rate_limits.window_started_at < ${resetAt} then 1 else participant_login_rate_limits.failed_attempt_count + 1 end,
      updated_at = ${now}`);
}

export async function clearAccessCodeRateLimit(keyHash: string): Promise<void> {
  await database().execute(sql`delete from participant_login_rate_limits where key_hash = ${keyHash}`);
}
