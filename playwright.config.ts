import { defineConfig, devices } from "@playwright/test";
import fs from "node:fs";

const localEnvironment = Object.fromEntries(fs.readFileSync(".env.local", "utf8")
  .split(/\r?\n/)
  .filter((line) => line && !line.startsWith("#") && line.includes("="))
  .map((line) => {
    const separator = line.indexOf("=");
    return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
  }));
const testDatabaseUrl = process.env.TEST_DATABASE_URL ?? localEnvironment.TEST_DATABASE_URL;
if (!testDatabaseUrl || testDatabaseUrl === (process.env.DATABASE_URL ?? localEnvironment.DATABASE_URL)) {
  throw new Error("Playwright requires an isolated TEST_DATABASE_URL.");
}

export default defineConfig({
  testDir: "./e2e",
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
    env: { ...localEnvironment, ...process.env, DATABASE_URL: testDatabaseUrl, DATABASE_POOL_MAX: "1" },
  },
  use: { baseURL: "http://127.0.0.1:3100", viewport: { width: 1280, height: 800 }, trace: "retain-on-failure" },
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "edge", use: { ...devices["Desktop Edge"], channel: "msedge" } },
  ],
});
