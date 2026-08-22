import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { accessCodeLimiterKey } from "./access-code-rate-limit";

const migration = readFileSync("supabase/migrations/0004_predeployment_security_and_exports.sql", "utf8");
const lockdownMigration = readFileSync("supabase/migrations/0005_research_view_lockdown.sql", "utf8");
const limiter = readFileSync("src/lib/study/access-code-rate-limit.ts", "utf8");
const loginRoute = readFileSync("src/app/api/participant/enter/route.ts", "utf8");

describe("pre-deployment database contract", () => {
  it("exports the current canonical observation JSON fields, including nested actorAction", () => {
    for (const field of ["stateBeforeParameters", "availableInformationIds", "actorAction'->>'id", "actorAction'->>'family", "actorAction'->'payload", "goalAchievedEverAfter", "commitmentStateAfter", "qualityStatus"]) {
      expect(migration).toContain(field);
    }
    expect(migration).not.toContain("observation->>'actionId'");
  });

  it("revokes the researcher-only participant RPC from participant-facing roles", () => {
    expect(migration).toContain("revoke all on function public.create_participant(uuid, text) from public, anon, authenticated");
  });

  it("revokes every research view from Supabase client roles", () => {
    for (const view of ["research_participant_status", "research_run_status", "research_observation_export", "research_measure_export"]) {
      expect(lockdownMigration).toContain(`revoke all on table public.${view} from public, anon, authenticated`);
    }
  });

  it("uses a keyed hash for limiter identity without storing raw network or access-code values", () => {
    const old = process.env.RATE_LIMIT_SECRET;
    process.env.RATE_LIMIT_SECRET = "test-rate-limit-secret";
    const key = accessCodeLimiterKey(new Request("https://study.example/api/participant/enter", { headers: { "x-forwarded-for": "203.0.113.19", "user-agent": "test-agent" } }));
    expect(key).toMatch(/^[a-f0-9]{64}$/);
    expect(key).not.toContain("203.0.113.19");
    expect(migration).toContain("key_hash text primary key");
    expect(migration).not.toContain("access_code");
    if (old === undefined) delete process.env.RATE_LIMIT_SECRET;
    else process.env.RATE_LIMIT_SECRET = old;
  });

  it("clears nine prior failures after a valid active participant is established", () => {
    expect(limiter).toContain("export async function clearAccessCodeRateLimit");
    expect(limiter).toContain("delete from participant_login_rate_limits where key_hash = ${keyHash}");
    const validParticipantGuard = loginRoute.indexOf("if (!record || record.withdrawnAt)");
    const reset = loginRoute.indexOf("await clearAccessCodeRateLimit(limiterKey);");
    const failureRecord = loginRoute.indexOf("await recordFailedAccessCodeAttempt(limiterKey);");
    expect(reset).toBeGreaterThan(validParticipantGuard);
    expect(reset).toBeGreaterThan(failureRecord);
  });
});
