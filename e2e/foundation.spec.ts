import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("home exposes exactly the three conformance-ready frozen workflows", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Three frozen workflow instruments" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Course / Configuration" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Information / Decision" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Troubleshooting / Recovery" })).toBeVisible();
  await expect(page.getByText("C03", { exact: true })).toHaveCount(0);
});

test("Information preview assigns a hidden balanced room-order condition automatically", async ({ page }) => {
  await page.goto("/admin/preview/information_decision");
  await expect(page.getByRole("heading", { name: "Information / Decision" })).toBeVisible();
  await expect(page.getByText("Room order variant", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Reset preview" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Show debug panel" })).toBeVisible();
  await page.getByRole("button", { name: "Show debug panel" }).click();
  await expect(page.getByText("conformance_ready", { exact: true })).toBeVisible();
  await expect(page.getByText("Assigned room order", { exact: true })).toBeVisible();
  await expect(page.locator("pre").filter({ hasText: /"roomOrderVariant": "R[1-7]"/ }).first()).toBeVisible();
});

test("generic fixture interface executes the synthetic conformance check accessibly", async ({ page }) => {
  await page.goto("/admin/fixtures");
  await expect(page.getByRole("heading", { name: "Synthetic engine check" })).toBeVisible();
  await expect(page.getByText("Pass", { exact: true })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
