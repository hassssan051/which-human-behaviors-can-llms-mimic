// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getWorkflowModule } from "@/workflows/core/registry";
import type { RunContext } from "@/workflows/core/types";
import { useWorkflowRunStore } from "@/stores/workflow-run-store";
import { flushWorkflowQueue, WorkflowSyncRequestError } from "./workflow-sync";

function queueOneAction() {
  const workflowModule = getWorkflowModule("course_configuration");
  const fixture = workflowModule.referenceFixtures[0];
  const runId = crypto.randomUUID();
  const context: RunContext = {
    runId,
    workflowId: "course_configuration",
    phase: "test",
    conditionVariant: fixture.conditionVariant,
    presentationId: `${runId}:p:1`,
  };
  const state = workflowModule.createInitialState(context);
  useWorkflowRunStore.getState().initialize({
    runId,
    workflowId: context.workflowId,
    workflowVersion: workflowModule.metadata.workflowVersion,
    phase: "test",
    state,
    presentation: workflowModule.createPresentation(state, context),
    goalAchievedEver: false,
    lastServerConfirmedIndex: 0,
    ownerTabId: "tab-one",
    viewport: { width: 1280, height: 800 },
  });
  useWorkflowRunStore.getState().acceptAction(fixture.actions[0], { monotonic: 100, wallClock: 1000 });
}

describe("workflow synchronization failure policy", () => {
  beforeEach(() => {
    localStorage.clear();
    useWorkflowRunStore.setState({ active: null, hydrated: true, syncStatus: "idle", syncError: null });
    vi.restoreAllMocks();
  });

  it("freezes a rejected trace and retains its durable queue", async () => {
    queueOneAction();
    const request = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ error: "Client replay mismatch" }), {
      status: 409,
      headers: { "content-type": "application/json" },
    }));
    await expect(flushWorkflowQueue("tab-nonce")).rejects.toBeInstanceOf(WorkflowSyncRequestError);
    expect(useWorkflowRunStore.getState().syncStatus).toBe("blocked");
    expect(useWorkflowRunStore.getState().active?.pending).toHaveLength(1);
    expect(request.mock.calls[0][1]).not.toHaveProperty("keepalive");
  });

  it("keeps infrastructure failures retryable without discarding queued actions", async () => {
    queueOneAction();
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ error: "sync_failed" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    }));
    await expect(flushWorkflowQueue("tab-nonce")).rejects.toMatchObject({ retryable: true, status: 500 });
    expect(useWorkflowRunStore.getState().syncStatus).toBe("failed");
    expect(useWorkflowRunStore.getState().active?.pending).toHaveLength(1);
  });
});
