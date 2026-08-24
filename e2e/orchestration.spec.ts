import { expect, test } from "@playwright/test";
import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import postgres from "postgres";
import { SignJWT } from "jose";
import { getWorkflowModule } from "../src/workflows/core/registry";

const environment = Object.fromEntries(fs.readFileSync(".env.local", "utf8")
  .split(/\r?\n/)
  .filter((line) => line && !line.startsWith("#") && line.includes("="))
  .map((line) => {
    const separator = line.indexOf("=");
    return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
  }));
const testDatabaseUrl = process.env.TEST_DATABASE_URL ?? environment.TEST_DATABASE_URL;
const codePepper = process.env.CODE_PEPPER ?? environment.CODE_PEPPER;
const sessionSecret = process.env.SESSION_SECRET ?? environment.SESSION_SECRET;
if (!testDatabaseUrl || !codePepper || !sessionSecret) throw new Error("E2E test environment is incomplete.");

const sql = postgres(testDatabaseUrl, { max: 1 });
const cohortId = randomUUID();
const participantId = randomUUID();
const contentId = randomUUID();
const accessCode = `LOCAL-${randomUUID().slice(0, 12)}`;

test.beforeAll(async () => {
  const courseVersion = getWorkflowModule("course_configuration").metadata.workflowVersion;
  const informationVersion = getWorkflowModule("information_decision").metadata.workflowVersion;
  const troubleshootingVersion = getWorkflowModule("troubleshooting_recovery").metadata.workflowVersion;
  const accessCodeHash = createHash("sha256").update(`${codePepper}:${accessCode.toUpperCase()}`).digest("hex");
  await sql`insert into content_versions (id, kind, version, body, approved_at) values (${contentId}, 'consent', ${`e2e-${contentId}`}, 'E2E consent', now())`;
  await sql`insert into cohorts (id, name, phase_v2, status, consent_content_id, workflow_versions) values (
    ${cohortId}, ${`e2e-${cohortId}`}, 'test', 'active', ${contentId},
    ${sql.json({ course_configuration: courseVersion, information_decision: informationVersion, troubleshooting_recovery: troubleshootingVersion })}
  )`;
  await sql`insert into participants (id, cohort_id, reference, access_code_hash, active, current_stage, current_workflow_ordinal, practice_completed_at)
    values (${participantId}, ${cohortId}, ${`e2e-${participantId}`}, ${accessCodeHash}, true, 'workflow', 1, now())`;
  await sql`insert into consents (participant_id, content_version_id, accepted) values (${participantId}, ${contentId}, true)`;
  await sql`insert into workflow_assignments (participant_id, workflow_id, ordinal, sequence_id, condition_variant, workflow_version) values
    (${participantId}, 'course_configuration', 1, 'O1', '{}'::jsonb, ${courseVersion}),
    (${participantId}, 'information_decision', 2, 'O1', '{"roomOrderVariant":"R1"}'::jsonb, ${informationVersion}),
    (${participantId}, 'troubleshooting_recovery', 3, 'O1', '{}'::jsonb, ${troubleshootingVersion})`;
});

test.afterAll(async () => {
  await sql`delete from participants where id = ${participantId}`;
  await sql`delete from cohorts where id = ${cohortId}`;
  await sql`delete from content_versions where id = ${contentId}`;
  await sql.end();
});

test("ordinary actions remain local during delayed sync and exact state survives refresh", async ({ context, page }) => {
  test.setTimeout(45_000);
  let releaseFirstSync!: () => void;
  const firstSyncGate = new Promise<void>((resolve) => { releaseFirstSync = resolve; });
  let firstSyncStarted!: () => void;
  const firstSyncRequest = new Promise<void>((resolve) => { firstSyncStarted = resolve; });
  let delayFirstSync = true;
  const synchronizedBatchSizes: number[] = [];
  await page.route("**/api/workflows/course_configuration/sync", async (route) => {
    synchronizedBatchSizes.push((route.request().postDataJSON() as { entries: unknown[] }).entries.length);
    if (delayFirstSync) {
      delayFirstSync = false;
      firstSyncStarted();
      await firstSyncGate;
    }
    await route.continue();
  });

  const token = await new SignJWT({ participantId, cohortId, role: "participant" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(sessionSecret));
  await context.addCookies([{ name: "human-study-session", value: token, url: "http://127.0.0.1:3100", httpOnly: true, sameSite: "Strict" }]);
  await page.goto("/study/workflow/course_configuration");
  await expect(page.getByRole("button", { name: "Begin" })).toBeVisible();

  const firstActionAt = Date.now();
  await page.getByRole("button", { name: "Begin" }).click();
  await expect(page.getByRole("button", { name: "Open Practice Board" })).toBeVisible({ timeout: 750 });
  expect(Date.now() - firstActionAt).toBeLessThan(1_000);
  await page.getByRole("button", { name: "Open Practice Board" }).click();
  await expect(page.getByText("Board controls", { exact: true })).toBeVisible({ timeout: 750 });

  await page.getByRole("combobox", { name: "View", exact: true }).selectOption("Board");
  await firstSyncRequest;
  const secondDuringSyncAt = Date.now();
  await page.getByLabel("Group cards by").selectOption("Status");
  await expect(page.getByLabel("Group cards by")).toHaveValue("Status", { timeout: 750 });
  expect(Date.now() - secondDuringSyncAt).toBeLessThan(1_000);

  releaseFirstSync();
  await expect.poll(async () => page.evaluate(() => {
    const raw = localStorage.getItem("human-study-active-workflow-v1");
    return raw ? JSON.parse(raw).state.active.pending.length : -1;
  }), { timeout: 10_000 }).toBe(0);

  await page.getByRole("button", { name: "Display" }).click();
  await expect(page.getByLabel("Completed cards")).toBeVisible();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem("human-study-active-workflow-v1")!).state.active.pending.length)).toBe(1);
  await page.reload();
  await expect(page.getByRole("combobox", { name: "View", exact: true })).toHaveValue("Board");
  await expect(page.getByLabel("Group cards by")).toHaveValue("Status");
  await expect(page.getByLabel("Completed cards")).toBeVisible();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem("human-study-active-workflow-v1")!).state.active.pending.length), { timeout: 10_000 }).toBe(0);
  expect(Math.max(...synchronizedBatchSizes)).toBeGreaterThanOrEqual(3);
});
