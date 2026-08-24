import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import postgres from "postgres";
import { SignJWT } from "jose";
import { getWorkflowModule } from "../src/workflows/core/registry";
import type { WorkflowId } from "../src/workflows/core/types";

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
const seeded: Array<{ participantId: string; cohortId: string; contentId: string }> = [];

async function seedParticipant(order: WorkflowId[]) {
  const cohortId = randomUUID();
  const participantId = randomUUID();
  const contentId = randomUUID();
  const accessCode = `LOCAL-${randomUUID().slice(0, 12)}`;
  const versions = Object.fromEntries(order.map((workflowId) => [workflowId, getWorkflowModule(workflowId).metadata.workflowVersion]));
  const accessCodeHash = createHash("sha256").update(`${codePepper}:${accessCode.toUpperCase()}`).digest("hex");
  await sql`insert into content_versions (id, kind, version, body, approved_at) values (${contentId}, 'consent', ${`e2e-${contentId}`}, 'E2E consent', now())`;
  await sql`insert into cohorts (id, name, phase_v2, status, consent_content_id, workflow_versions) values (
    ${cohortId}, ${`e2e-${cohortId}`}, 'test', 'active', ${contentId}, ${sql.json(versions)}
  )`;
  await sql`insert into participants (id, cohort_id, reference, access_code_hash, active, current_stage, current_workflow_ordinal, practice_completed_at)
    values (${participantId}, ${cohortId}, ${`e2e-${participantId}`}, ${accessCodeHash}, true, 'workflow', 1, now())`;
  await sql`insert into consents (participant_id, content_version_id, accepted) values (${participantId}, ${contentId}, true)`;
  for (const [index, workflowId] of order.entries()) {
    const conditionVariant = workflowId === "information_decision" ? { roomOrderVariant: "R1" } : {};
    await sql`insert into workflow_assignments (participant_id, workflow_id, ordinal, sequence_id, condition_variant, workflow_version) values (
      ${participantId}, ${workflowId}, ${index + 1}, ${`E2E-${participantId}`}, ${sql.json(conditionVariant)}, ${versions[workflowId]}
    )`;
  }
  seeded.push({ participantId, cohortId, contentId });
  return { participantId, cohortId, firstWorkflow: order[0] };
}

async function authenticate(context: BrowserContext, participantId: string, cohortId: string) {
  const token = await new SignJWT({ participantId, cohortId, role: "participant" })
    .setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("1h")
    .sign(new TextEncoder().encode(sessionSecret));
  await context.addCookies([{ name: "human-study-session", value: token, url: "http://127.0.0.1:3100", httpOnly: true, sameSite: "Strict" }]);
}

async function pendingCount(page: Page) {
  return page.evaluate(() => {
    const raw = localStorage.getItem("human-study-active-workflow-v1");
    return raw ? JSON.parse(raw).state.active?.pending.length ?? 0 : 0;
  });
}

test.afterEach(async ({ context }) => {
  await Promise.all(context.pages().map((page) => page.close()));
  for (const item of seeded.splice(0)) {
    await sql`delete from participants where id = ${item.participantId}`;
    await sql`delete from cohorts where id = ${item.cohortId}`;
    await sql`delete from content_versions where id = ${item.contentId}`;
  }
});

test.afterAll(async () => { await sql.end(); });

test("an authoritative invalidated start clears local state instead of resuming it", async ({ context, page }) => {
  const seededParticipant = await seedParticipant(["course_configuration", "information_decision", "troubleshooting_recovery"]);
  await authenticate(context, seededParticipant.participantId, seededParticipant.cohortId);
  await page.goto("/study/workflow/course_configuration");
  await expect(page.getByRole("button", { name: "Begin" })).toBeVisible();
  await page.getByRole("button", { name: "Begin" }).click();
  await expect.poll(() => pendingCount(page)).toBe(1);
  await page.route("**/api/workflows/course_configuration/start", (route) => route.fulfill({
    status: 409,
    contentType: "application/json",
    body: JSON.stringify({ invalidated: true, error: "session_interruption" }),
  }));
  await page.reload();
  await expect(page.getByRole("heading", { name: "Workflow unavailable" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Begin" })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("human-study-active-workflow-v1")!).state.active)).toBeNull();
});

test("a non-retriable sync conflict freezes controls and retains the rejected trace", async ({ context, page }) => {
  const seededParticipant = await seedParticipant(["course_configuration", "information_decision", "troubleshooting_recovery"]);
  await authenticate(context, seededParticipant.participantId, seededParticipant.cohortId);
  await page.route("**/api/workflows/course_configuration/sync", (route) => route.fulfill({
    status: 409,
    contentType: "application/json",
    body: JSON.stringify({ error: "Client replay mismatch" }),
  }));
  await page.goto("/study/workflow/course_configuration");
  await page.getByRole("button", { name: "Begin" }).click();
  await expect(page.getByRole("button", { name: "Open Practice Board" })).toBeVisible();
  await expect(page.getByText(/task has been frozen/i)).toBeVisible({ timeout: 8_000 });
  await expect(page.getByRole("button", { name: "Open Practice Board" })).toBeDisabled();
  expect(await pendingCount(page)).toBe(1);
});

test("offline actions reconnect as one exact, duplicate-free trace", async ({ context, page }) => {
  const seededParticipant = await seedParticipant(["course_configuration", "information_decision", "troubleshooting_recovery"]);
  await authenticate(context, seededParticipant.participantId, seededParticipant.cohortId);
  await page.goto("/study/workflow/course_configuration");
  await expect(page.getByRole("button", { name: "Begin" })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole("button", { name: "Begin" }).click();
  await page.getByRole("button", { name: "Open Practice Board" }).click();
  await page.getByRole("combobox", { name: "View", exact: true }).selectOption("Board");
  await page.getByLabel("Group cards by").selectOption("Status");
  expect(await pendingCount(page)).toBe(4);
  await context.setOffline(false);
  await expect.poll(() => pendingCount(page), { timeout: 12_000 }).toBe(0);
  const actions = await sql<{ action_id: string | null }[]>`
    select wo.observation->'actorAction'->>'id' as action_id
    from workflow_observations wo join workflow_runs wr on wr.id = wo.run_id
    where wr.participant_id = ${seededParticipant.participantId}
    order by wo.observation_index
  `;
  expect(actions.map((row) => row.action_id)).toEqual([null, "C_BEGIN", "C_OPEN_BOARD", "C_CHANGE_VIEW", "C_CHANGE_GROUP_BY"]);
});

test("a terminal 5xx blocks progression until retry, then advances and persists once", async ({ context, page }) => {
  const seededParticipant = await seedParticipant(["troubleshooting_recovery", "course_configuration", "information_decision"]);
  await authenticate(context, seededParticipant.participantId, seededParticipant.cohortId);
  await page.route("**/api/workflows/troubleshooting_recovery/sync", (route) => route.fulfill({
    status: 500,
    contentType: "application/json",
    body: JSON.stringify({ error: "sync_failed" }),
  }));
  await page.goto("/study/workflow/troubleshooting_recovery");
  await page.getByRole("button", { name: "Begin" }).click();
  await page.getByRole("button", { name: "Cannot complete" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Cannot complete" }).click();
  await expect(page.getByRole("button", { name: "Retry saving" })).toBeVisible();
  const [beforeRetry] = await sql<{ current_stage: string; current_workflow_ordinal: number }[]>`
    select current_stage, current_workflow_ordinal from participants where id = ${seededParticipant.participantId}
  `;
  expect(beforeRetry).toMatchObject({ current_stage: "workflow", current_workflow_ordinal: 1 });
  await page.unroute("**/api/workflows/troubleshooting_recovery/sync");
  await page.getByRole("button", { name: "Retry saving" }).click();
  await expect(page).toHaveURL(/\/study\/workflow\/course_configuration$/, { timeout: 12_000 });
  const actions = await sql<{ action_id: string | null }[]>`
    select wo.observation->'actorAction'->>'id' as action_id
    from workflow_observations wo join workflow_runs wr on wr.id = wo.run_id
    where wr.participant_id = ${seededParticipant.participantId} and wr.workflow_id = 'troubleshooting_recovery'
    order by wo.observation_index
  `;
  expect(actions.map((row) => row.action_id)).toEqual([null, "T_BEGIN", "T_ABANDON"]);
});

for (const workflowId of ["information_decision", "troubleshooting_recovery"] as const) {
  test(`${workflowId} restores its exact interface after refresh`, async ({ context, page }) => {
    const remaining = workflowId === "information_decision"
      ? ["troubleshooting_recovery", "course_configuration"] as WorkflowId[]
      : ["course_configuration", "information_decision"] as WorkflowId[];
    const seededParticipant = await seedParticipant([workflowId, ...remaining]);
    await authenticate(context, seededParticipant.participantId, seededParticipant.cohortId);
    await page.goto(`/study/workflow/${workflowId}`);
    await page.getByRole("button", { name: "Begin" }).click();
    if (workflowId === "information_decision") {
      await page.getByLabel("Capacity").selectOption("8+");
      await page.reload();
      await expect(page.getByLabel("Capacity")).toHaveValue("8+");
    } else {
      await page.getByRole("button", { name: "Open" }).first().click();
      await expect(page.getByRole("button", { name: "File", exact: true })).toBeVisible();
      await page.reload();
      await expect(page.getByRole("button", { name: "File", exact: true })).toBeVisible();
      await expect(page.getByText("Project Meeting Handout", { exact: true })).toBeVisible();
    }
  });
}

test("a second tab invalidates the server run and the original tab freezes on sync", async ({ context, page }) => {
  const seededParticipant = await seedParticipant(["course_configuration", "information_decision", "troubleshooting_recovery"]);
  await authenticate(context, seededParticipant.participantId, seededParticipant.cohortId);
  await page.goto("/study/workflow/course_configuration");
  await expect(page.getByRole("button", { name: "Begin" })).toBeVisible();
  const secondTab = await context.newPage();
  await secondTab.goto("/study/workflow/course_configuration");
  await expect(secondTab.getByRole("heading", { name: "Workflow unavailable" })).toBeVisible();
  await page.getByRole("button", { name: "Begin" }).click();
  await expect(page.getByText(/task has been frozen/i)).toBeVisible({ timeout: 8_000 });
  const [run] = await sql<{ disposition_v2: string }[]>`
    select disposition_v2 from workflow_runs where participant_id = ${seededParticipant.participantId}
  `;
  expect(run.disposition_v2).toBe("technical_invalid");
});
