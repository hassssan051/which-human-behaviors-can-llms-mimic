import { defineConfig } from "vitest/config";
import fs from "fs";
import path from "path";

export default defineConfig(() => {
  try {
    const envLocal = fs.readFileSync(path.resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of envLocal.split("\n")) {
      const parts = line.split("=");
      if (parts.length >= 2) {
        const key = parts.shift()?.trim();
        const value = parts.join("=").trim();
        if (key && !process.env[key]) process.env[key] = value;
      }
    }
    const testDb = process.env.TEST_DATABASE_URL;
    const prodDb = process.env.DATABASE_URL;

    if (!testDb) {
      throw new Error("TEST_DATABASE_URL is absent. Integration tests require an isolated database.");
    }
    if (testDb === prodDb) {
      throw new Error("TEST_DATABASE_URL resolves to the same target as DATABASE_URL. Test database must be isolated.");
    }
    process.env.DATABASE_URL = testDb;
  } catch (err) {
    if (err instanceof Error && err.message.includes("TEST_DATABASE_URL")) throw err;
  }

  return {
    resolve: { alias: { "@": `${import.meta.dirname}/src` } },
    test: { environment: "node", include: ["src/**/*.test.ts"] },
  };
});
