import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("local-first execution protocol contract", () => {
  const migration = readFileSync("supabase/migrations/0008_local_first_workflow_execution.sql", "utf8");
  const precisionMigration = readFileSync("supabase/migrations/0009_presentation_receipt_timestamp_precision.sql", "utf8");
  const exportMigration = readFileSync("supabase/migrations/0010_local_first_research_exports.sql", "utf8");
  const shell = readFileSync("src/components/workflows/WorkflowShell.tsx", "utf8");
  const syncClient = readFileSync("src/lib/study/workflow-sync.ts", "utf8");
  const syncRoute = readFileSync("src/app/api/workflows/[workflowId]/sync/route.ts", "utf8");

  it("preserves old runs and records client action timing separately from ingestion time", () => {
    expect(migration).toContain("DEFAULT 'human-execution-1.0'");
    expect(migration).toContain("client_monotonic_timestamp");
    expect(migration).toContain("client_wall_clock_timestamp");
  });

  it("uses double precision for epoch-scale receipt timestamps", () => {
    expect(precisionMigration).toContain("ALTER COLUMN client_monotonic_timestamp TYPE double precision");
  });

  it("keeps startup responses authoritative and does not use a local reload fallback", () => {
    expect(shell).toContain("let response: Response");
    expect(shell).toContain("clearLocalRun();");
    expect(shell).toContain("Connection required");
    expect(shell).not.toContain("setMode(\"local\");\n      } else");
  });

  it("freezes non-retriable synchronization conflicts and does not use keepalive batching", () => {
    expect(syncClient).toContain("nonRetryable ? \"blocked\"");
    expect(syncClient).not.toContain("keepalive");
  });

  it("exports protocol and client timing while preserving owner-only view access", () => {
    expect(exportMigration).toContain("wr.execution_protocol_version");
    expect(exportMigration).toContain("wo.client_monotonic_timestamp");
    expect(exportMigration).toContain("wo.client_wall_clock_timestamp");
    for (const view of ["research_run_status", "research_observation_export"]) {
      for (const role of ["public", "anon", "authenticated"]) expect(exportMigration).toContain(`public.${view} from ${role}`);
    }
  });

  it("uses local actions and a batch sync route instead of a per-action mutation", () => {
    expect(shell).toContain("acceptLocalAction(action");
    expect(shell).toContain("performance.timeOrigin + performance.now()");
    expect(shell).toContain("Date.now()");
    expect(shell).not.toContain("fetch(`/api/workflows/${workflowId}/action`, request)");
    expect(syncRoute).toContain("synchronizeWorkflowActions");
  });
});
