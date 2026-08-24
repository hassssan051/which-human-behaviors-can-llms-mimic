// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getWorkflowModule, workflowRegistry } from "@/workflows/core/registry";
import type { RunContext } from "@/workflows/core/types";
import { useWorkflowRunStore } from "./workflow-run-store";

describe("durable local workflow run", () => {
  beforeEach(() => {
    localStorage.clear();
    useWorkflowRunStore.setState({ active: null, hydrated: true, syncStatus: "idle", syncError: null });
  });

  it("commits actions synchronously and restores pending trace and original timing", async () => {
    const workflowModule = getWorkflowModule("course_configuration");
    const fixture = workflowModule.referenceFixtures[0];
    const context: RunContext = {
      runId: "00000000-0000-4000-8000-000000000001",
      workflowId: "course_configuration",
      phase: "test",
      conditionVariant: fixture.conditionVariant,
      presentationId: "00000000-0000-4000-8000-000000000001:p:1",
    };
    const state = workflowModule.createInitialState(context);
    const presentation = workflowModule.createPresentation(state, context);
    useWorkflowRunStore.getState().initialize({
      runId: context.runId,
      workflowId: context.workflowId,
      workflowVersion: workflowModule.metadata.workflowVersion,
      phase: "test",
      state,
      presentation,
      goalAchievedEver: false,
      lastServerConfirmedIndex: 0,
      ownerTabId: "tab-one",
      viewport: { width: 1280, height: 800 },
    });

    const network = vi.spyOn(globalThis, "fetch");
    const started = performance.now();
    useWorkflowRunStore.getState().acceptAction(fixture.actions[0], { monotonic: 1000, wallClock: 2000 });
    const elapsed = performance.now() - started;
    const committed = useWorkflowRunStore.getState().active!;
    expect(elapsed).toBeLessThan(50);
    expect(network).not.toHaveBeenCalled();
    expect(committed.pending).toHaveLength(1);
    expect(committed.pending[0].clientMonotonicTimestamp).toBe(1000);
    expect(committed.pending[0].clientWallClockTimestamp).toBe(2000);
    expect(committed.presentation).toEqual(committed.pending[0].clientPresentationAfter);

    const persisted = localStorage.getItem("human-study-active-workflow-v1")!;
    expect(persisted).toContain("clientWallClockTimestamp");
    expect(persisted).not.toContain("availableInformationIds");
    useWorkflowRunStore.setState({ active: null });
    localStorage.setItem("human-study-active-workflow-v1", persisted);
    await useWorkflowRunStore.persist.rehydrate();
    const restored = useWorkflowRunStore.getState().active!;
    expect(restored.state).toEqual(committed.state);
    expect(restored.presentation).toEqual(committed.presentation);
    expect(restored.pending).toEqual(committed.pending);
    expect(restored.pending[0].clientMonotonicTimestamp).toBe(1000);
    network.mockRestore();
  });

  it("keeps later actions responsive while earlier entries remain unsynchronized", () => {
    const workflowModule = getWorkflowModule("course_configuration");
    const fixture = workflowModule.referenceFixtures[0];
    const context: RunContext = {
      runId: "00000000-0000-4000-8000-000000000002",
      workflowId: "course_configuration",
      phase: "test",
      conditionVariant: fixture.conditionVariant,
      presentationId: "00000000-0000-4000-8000-000000000002:p:1",
    };
    const state = workflowModule.createInitialState(context);
    const presentation = workflowModule.createPresentation(state, context);
    useWorkflowRunStore.getState().initialize({
      runId: context.runId,
      workflowId: context.workflowId,
      workflowVersion: workflowModule.metadata.workflowVersion,
      phase: "test",
      state,
      presentation,
      goalAchievedEver: false,
      lastServerConfirmedIndex: 0,
      ownerTabId: "tab-one",
      viewport: { width: 1280, height: 800 },
    });
    useWorkflowRunStore.getState().acceptAction(fixture.actions[0], { monotonic: 100, wallClock: 1000 });
    useWorkflowRunStore.getState().acceptAction(fixture.actions[1], { monotonic: 200, wallClock: 1100 });
    const active = useWorkflowRunStore.getState().active!;
    expect(active.pending.map((entry) => entry.observationIndex)).toEqual([2, 3]);
    expect(active.pending.map((entry) => entry.clientMonotonicTimestamp)).toEqual([100, 200]);
  });

  it("refuses to collect more actions after an integrity conflict", () => {
    const workflowModule = getWorkflowModule("course_configuration");
    const fixture = workflowModule.referenceFixtures[0];
    const runId = "00000000-0000-4000-8000-000000000099";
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
    useWorkflowRunStore.getState().setSyncStatus("blocked", "replay mismatch");
    useWorkflowRunStore.getState().acceptAction(fixture.actions[0], { monotonic: 100, wallClock: 1000 });
    expect(useWorkflowRunStore.getState().active?.pending).toHaveLength(0);
  });

  for (const [index, [workflowId, workflowModule]] of [...workflowRegistry.entries()].entries()) {
    it(`restores the exact ${workflowId} interface state and pending trace`, async () => {
      const fixture = workflowModule.referenceFixtures[0];
      const runId = `00000000-0000-4000-8000-${String(index + 10).padStart(12, "0")}`;
      const context: RunContext = {
        runId,
        workflowId,
        phase: "test",
        conditionVariant: fixture.conditionVariant,
        presentationId: `${runId}:p:1`,
      };
      const state = workflowModule.createInitialState(context);
      const presentation = workflowModule.createPresentation(state, context);
      useWorkflowRunStore.getState().initialize({
        runId,
        workflowId,
        workflowVersion: workflowModule.metadata.workflowVersion,
        phase: "test",
        state,
        presentation,
        goalAchievedEver: workflowModule.getResearchStatus(state).goalCurrent,
        lastServerConfirmedIndex: 0,
        ownerTabId: "tab-one",
        viewport: { width: 1280, height: 800 },
      });
      fixture.actions.slice(0, 2).forEach((action, actionIndex) => {
        useWorkflowRunStore.getState().acceptAction(action, {
          monotonic: 100 + actionIndex * 100,
          wallClock: 1_000 + actionIndex * 100,
        });
      });
      const beforeRefresh = structuredClone(useWorkflowRunStore.getState().active!);
      const persisted = localStorage.getItem("human-study-active-workflow-v1")!;
      useWorkflowRunStore.setState({ active: null });
      localStorage.setItem("human-study-active-workflow-v1", persisted);
      await useWorkflowRunStore.persist.rehydrate();
      expect(useWorkflowRunStore.getState().active).toEqual(beforeRefresh);
    });
  }
});
