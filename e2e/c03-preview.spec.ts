import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("C03 first S1 exposes all required choices without accessibility violations", async ({ page }) => {
  await page.goto("/admin/preview/c03");
  await page.getByRole("button", { name: "Begin" }).click();
  await expect(page.getByRole("button", { name: "Compare plans" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open PlanGuide (new)" })).toBeVisible();
  await expect(page.getByRole("button", { name: "How PlanGuide works" })).toBeVisible();
  await expect(page.getByRole("button", { name: "View details" })).toHaveCount(4);
  await expect(page.getByRole("button", { name: "Choose plan" })).toHaveCount(4);
  const results = await new AxeBuilder({ page }).exclude(".debug").analyze();
  expect(results.violations).toEqual([]);
});

test("C03 preserves reversible choice and neutral ending semantics", async ({ page }) => {
  await page.goto("/admin/preview/c03");
  await page.getByRole("button", { name: "Begin" }).click();
  await page.locator("article").filter({ hasText: "Lite" }).getByRole("button", { name: "Choose plan" }).click();
  await expect(page.getByRole("heading", { name: "Lite" })).toBeVisible();
  await page.getByRole("button", { name: "Change selection" }).click();
  await page.locator("article").filter({ hasText: "Team" }).getByRole("button", { name: "Choose plan" }).click();
  await page.getByRole("button", { name: "Confirm selection" }).click();
  await expect(page.getByText("Your selection has been recorded.")).toBeVisible();
  await page.getByRole("button", { name: "Finish workflow" }).click();
  await expect(page.getByRole("heading", { name: "Workflow ended" })).toBeVisible();
  await expect(page.getByText("c03_i1_postcommit_backtrack_rate")).toBeVisible();
  await expect(page.locator(".debug section").filter({ hasText: "Derived measures" }).getByText("successful_finish")).toBeVisible();
});

test("Cannot complete is cancellable and plan order variants affect presentation only", async ({ page }) => {
  await page.goto("/admin/preview/c03");
  await page.getByLabel("Plan order").selectOption("PO-4");
  await page.getByRole("button", { name: "Begin" }).click();
  await expect(page.locator(".plan-card h3")).toHaveText(["Plus", "Lite", "Team", "Core"]);
  await page.getByRole("button", { name: "Cannot complete" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("heading", { name: "Explore plans" })).toBeVisible();
});
