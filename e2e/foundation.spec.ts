import { expect, test } from "@playwright/test";

// Simulate a compliant viewport for tests
test.use({ viewport: { width: 1440, height: 900 }, userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" });

test("home exposes participant code entry", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Enter the workflow study" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();
});

test("participant login rejects invalid code", async ({ page }) => {
  await page.goto("/");
  // Provide enough characters to enable the button (needs at least 8 chars)
  await page.fill('input[id="study-code"]', "12345678");
  await page.click('button:has-text("Continue")');
  await expect(page.getByText("That study code is not active.")).toBeVisible({ timeout: 15_000 });
});

test("unknown participant code returns error from server", async ({ page }) => {
  await page.goto("/");
  await page.fill('input[id="study-code"]', "99999999");
  await page.click('button:has-text("Continue")');
  await expect(page.getByText("That study code is not active.")).toBeVisible({ timeout: 15_000 });
});
