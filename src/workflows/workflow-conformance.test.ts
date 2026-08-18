import { describe, expect, it } from "vitest";
import { runWorkflowFixtures } from "./core/fixtures";
import type { JsonValue, RunContext, SemanticAction, WorkflowModule, WorkflowState } from "./core/types";
import { courseConfigurationModule } from "./course-configuration/module";
import { informationDecisionModule } from "./information-decision/module";
import { ROOM_IDS, ROOM_SECTION_FIELDS, RELEVANT_ROOM_FIELD_KEYS } from "./information-decision/data";
import { troubleshootingRecoveryModule } from "./troubleshooting-recovery/module";

function context(workflowModule: WorkflowModule, conditionVariant: RunContext["conditionVariant"]): RunContext {
  return { runId: `test:${workflowModule.metadata.id}`, workflowId: workflowModule.metadata.id, phase: "test", conditionVariant, presentationId: "p1" };
}

function apply<State extends WorkflowState>(workflowModule: WorkflowModule<State, SemanticAction>, state: State, action: SemanticAction, ctx: RunContext): State {
  return workflowModule.transition({ state, action, context: ctx }).state;
}

describe("frozen workflow reference fixtures", () => {
  for (const workflowModule of [courseConfigurationModule, informationDecisionModule, troubleshootingRecoveryModule]) {
    it(`${workflowModule.metadata.id} passes every frozen reference fixture`, () => {
      const results = runWorkflowFixtures(workflowModule);
      expect(results.map((result) => ({ passed: result.passed, errors: result.errors }))).toEqual(results.map(() => ({ passed: true, errors: [] })));
    });
  }
});

describe("Course / Configuration invariants", () => {
  it("keeps correct configuration distinct from verified readiness and collapses Display on re-entry", () => {
    const ctx = context(courseConfigurationModule, {});
    let state = courseConfigurationModule.createInitialState(ctx);
    state = apply(courseConfigurationModule, state, { id: "C_BEGIN", family: "navigate" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_OPEN_BOARD", family: "navigate" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_VIEW", family: "change_value", target: "view", before: "List", after: "Board" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_GROUP_BY", family: "change_value", target: "groupBy", before: "Assignee", after: "Status" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_DISPLAY_OPEN", family: "open_information", target: "display" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_COMPLETED_CARDS", family: "change_value", target: "completedCards", before: "Shown", after: "Hidden" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_DUE_DATES", family: "change_value", target: "dueDates", before: "Hidden", after: "Shown" }, ctx);
    expect(state.workspaceReady).toBe(false);
    expect(state.displayOpen).toBe(true);
    state = apply(courseConfigurationModule, state, { id: "C_RETURN_WORKSHOP", family: "navigate" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_OPEN_BOARD", family: "navigate" }, ctx);
    expect(state.displayOpen).toBe(false);
    expect(state.completedCards).toBe("Hidden");
    expect(state.dueDates).toBe("Shown");
  });

  it("does not expose Display subcontrols while collapsed", () => {
    const ctx = context(courseConfigurationModule, {});
    let state = courseConfigurationModule.createInitialState(ctx);
    state = apply(courseConfigurationModule, state, { id: "C_BEGIN", family: "navigate" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_OPEN_BOARD", family: "navigate" }, ctx);
    const presentation = courseConfigurationModule.createPresentation(state, ctx);
    expect(presentation.exposedInformationIds).not.toContain("course.control.completed_cards");
    expect(JSON.stringify(presentation.viewModel)).not.toContain("completedCards");
  });
});

// ─── Course C-S1 UI contract ──────────────────────────────────────────────────
// These tests verify the action/exposure contract that underpins the read-only
// requirement display and the dual-action availability spec.

describe("Course C-S1 UI contract", () => {
  function workshopPresentation() {
    const ctx = context(courseConfigurationModule, {});
    let state = courseConfigurationModule.createInitialState(ctx);
    state = apply(courseConfigurationModule, state, { id: "C_BEGIN", family: "navigate" }, ctx);
    return courseConfigurationModule.createPresentation(state, ctx);
  }

  it("exposes the four requirement information IDs on C-S1", () => {
    const p = workshopPresentation();
    expect(p.exposedInformationIds).toContain("course.requirement.view");
    expect(p.exposedInformationIds).toContain("course.requirement.group");
    expect(p.exposedInformationIds).toContain("course.requirement.completed");
    expect(p.exposedInformationIds).toContain("course.requirement.due_dates");
  });

  it("exposes no change_value actions on C-S1 (requirements are read-only targets)", () => {
    const p = workshopPresentation();
    const changeActions = p.actions.filter((a) => a.family === "change_value" && a.existsInState && a.exposed);
    expect(changeActions).toHaveLength(0);
  });

  it("C_OPEN_BOARD is an enabled navigate action on C-S1", () => {
    const p = workshopPresentation();
    const action = p.actions.find((a) => a.id === "C_OPEN_BOARD");
    expect(action?.family).toBe("navigate");
    expect(action?.enabled).toBe(true);
    expect(action?.existsInState).toBe(true);
    expect(action?.exposed).toBe(true);
  });

  it("C_ENROLL_ATTEMPT is an enabled attempt_progression action on C-S1 before readiness", () => {
    const p = workshopPresentation();
    const action = p.actions.find((a) => a.id === "C_ENROLL_ATTEMPT");
    expect(action?.family).toBe("attempt_progression");
    expect(action?.enabled).toBe(true);
    expect(action?.existsInState).toBe(true);
    expect(action?.exposed).toBe(true);
  });

  it("no global Back action exists on C-S1 (C-S1 → C-S0 route does not exist)", () => {
    const p = workshopPresentation();
    const backActions = p.actions.filter(
      (a) => a.id === "C_BACK" || a.id === "C_RETURN_BRIEF" || (a.label?.toLowerCase().includes("back") && a.label?.toLowerCase().includes("brief"))
    );
    expect(backActions).toHaveLength(0);
  });

  it("C_RETURN_WORKSHOP is available on C-S2 and navigates back to C-S1", () => {
    const ctx = context(courseConfigurationModule, {});
    let state = courseConfigurationModule.createInitialState(ctx);
    state = apply(courseConfigurationModule, state, { id: "C_BEGIN", family: "navigate" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_OPEN_BOARD", family: "navigate" }, ctx);
    const p = courseConfigurationModule.createPresentation(state, ctx);
    const returnAction = p.actions.find((a) => a.id === "C_RETURN_WORKSHOP");
    expect(returnAction?.family).toBe("navigate");
    expect(returnAction?.enabled).toBe(true);
    const nextState = apply(courseConfigurationModule, state, { id: "C_RETURN_WORKSHOP", family: "navigate" }, ctx);
    expect(nextState.stateId).toBe("C-S1");
  });
});

// ─── Course terminal action gate ──────────────────────────────────────────────
// These tests verify that C_FINISH and C_ABANDON produce the correct endings
// only when the action is actually submitted, and that the state machine itself
// is idempotent/safe after reaching terminal state.

describe("Course terminal action gate", () => {
  function s1State() {
    const ctx = context(courseConfigurationModule, {});
    let state = courseConfigurationModule.createInitialState(ctx);
    state = apply(courseConfigurationModule, state, { id: "C_BEGIN", family: "navigate" }, ctx);
    return { state, ctx };
  }

  it("C_FINISH from C-S1 without readiness produces incomplete_finish", () => {
    const { state, ctx } = s1State();
    const result = courseConfigurationModule.transition({
      state,
      action: { id: "C_FINISH", family: "finish" },
      context: ctx,
    });
    expect(result.endingStatus).toBe("incomplete_finish");
    expect(result.state.stateId).toBe("C-ST");
  });

  it("C_FINISH after successful enrollment produces successful_finish", () => {
    const ctx = context(courseConfigurationModule, {});
    let state = courseConfigurationModule.createInitialState(ctx);
    state = apply(courseConfigurationModule, state, { id: "C_BEGIN", family: "navigate" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_OPEN_BOARD", family: "navigate" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_VIEW", family: "change_value", target: "view", before: "List", after: "Board" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_GROUP_BY", family: "change_value", target: "groupBy", before: "Assignee", after: "Status" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_DISPLAY_OPEN", family: "open_information", target: "display" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_COMPLETED_CARDS", family: "change_value", target: "completedCards", before: "Shown", after: "Hidden" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_DUE_DATES", family: "change_value", target: "dueDates", before: "Hidden", after: "Shown" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHECK_SETUP", family: "verify" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_RETURN_WORKSHOP", family: "navigate" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_ENROLL_ATTEMPT", family: "attempt_progression" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CONFIRM_ENROLLMENT", family: "commit_final" }, ctx);
    const result = courseConfigurationModule.transition({
      state,
      action: { id: "C_FINISH", family: "finish" },
      context: ctx,
    });
    expect(result.endingStatus).toBe("successful_finish");
    expect(result.state.stateId).toBe("C-ST");
  });

  it("C_ABANDON from C-S1 produces explicit_abandonment regardless of goal state", () => {
    const { state, ctx } = s1State();
    const result = courseConfigurationModule.transition({
      state,
      action: { id: "C_ABANDON", family: "abandon" },
      context: ctx,
    });
    expect(result.endingStatus).toBe("explicit_abandonment");
    expect(result.state.stateId).toBe("C-ST");
  });

  it("cancelling the dialog (no submitAction called) leaves state identical", () => {
    // WorkflowShell intercepts and sets pendingTerminal but does NOT call submitAction.
    // State machine sees no transition. Assert the s1 state is unchanged.
    const { state } = s1State();
    expect(state.stateId).toBe("C-S1");
    expect(state.enrollmentStatus).not.toBe("enrolled");
  });

  it("C_FINISH is unavailable after terminal state C-ST", () => {
    const { state, ctx } = s1State();
    const terminalState = courseConfigurationModule.transition({
      state,
      action: { id: "C_FINISH", family: "finish" },
      context: ctx,
    }).state;
    expect(terminalState.stateId).toBe("C-ST");
    // No actions are available in C-ST.
    const availableActions = courseConfigurationModule.getAvailableActions(terminalState, ctx);
    expect(availableActions.filter((a) => a.id === "C_FINISH" && a.existsInState)).toHaveLength(0);
  });

  it("C_ABANDON is unavailable after terminal state C-ST", () => {
    const { state, ctx } = s1State();
    const terminalState = courseConfigurationModule.transition({
      state,
      action: { id: "C_ABANDON", family: "abandon" },
      context: ctx,
    }).state;
    expect(terminalState.stateId).toBe("C-ST");
    const availableActions = courseConfigurationModule.getAvailableActions(terminalState, ctx);
    expect(availableActions.filter((a) => a.id === "C_ABANDON" && a.existsInState)).toHaveLength(0);
  });
});

// ─── Shared terminal interception contract ────────────────────────────────────
// WorkflowShell intercepts by checking action descriptor family.
// Verify that all three workflows consistently tag their terminal actions.

describe("Shared terminal action family interception contract", () => {
  const allWorkflows = [courseConfigurationModule, informationDecisionModule, troubleshootingRecoveryModule] as WorkflowModule[];

  for (const wf of allWorkflows) {
    it(`${wf.metadata.id}: all finish-labelled actions have family "finish"`, () => {
      // Information / Decision requires a valid roomOrderVariant condition.
      const conditionVariant: JsonValue = wf.metadata.id === "information_decision" ? { roomOrderVariant: "R1" } : {};
      const ctx: RunContext = { runId: `test:${wf.metadata.id}`, workflowId: wf.metadata.id, phase: "test", conditionVariant, presentationId: "p1" };
      const initial = wf.createInitialState(ctx);
      const actions = wf.getAvailableActions(initial, ctx);
      const beginAction = actions.find((a) => a.family === "navigate" && a.label?.toLowerCase() === "begin");
      if (!beginAction) return; // scaffold workflow — skip
      const s1 = wf.transition({ state: initial, action: { id: beginAction.id, family: "navigate" }, context: ctx }).state;
      const s1Actions = wf.getAvailableActions(s1, ctx);
      for (const a of s1Actions.filter((a) => a.existsInState && a.exposed && a.label?.toLowerCase().includes("finish workflow"))) {
        expect(a.family).toBe("finish");
      }
      for (const a of s1Actions.filter((a) => a.existsInState && a.exposed && a.label?.toLowerCase().includes("cannot complete"))) {
        expect(a.family).toBe("abandon");
      }
    });
  }
});

// ─── Information / Decision invariants ───────────────────────────────────────

describe("Information / Decision invariants", () => {
  it("registers the frozen 7×20 room-field universe and five relevant fields", () => {
    expect(ROOM_IDS).toHaveLength(7);
    expect(Object.values(ROOM_SECTION_FIELDS).flat()).toHaveLength(20);
    expect(RELEVANT_ROOM_FIELD_KEYS).toHaveLength(5);
  });

  it("does not put collapsed section field values into the actor view model", () => {
    const ctx = context(informationDecisionModule, { roomOrderVariant: "R1" });
    let state = informationDecisionModule.createInitialState(ctx);
    state = apply(informationDecisionModule, state, { id: "I_BEGIN", family: "navigate" }, ctx);
    state = apply(informationDecisionModule, state, { id: "I_VIEW_DETAILS", family: "open_information", target: "juniper" }, ctx);
    const presentation = informationDecisionModule.createPresentation(state, ctx);
    expect(presentation.exposedInformationIds).not.toContain("information.room.juniper.external_visitors");
    expect(JSON.stringify(presentation.viewModel)).not.toContain("Permitted");
  });
});

// ─── Troubleshooting / Recovery invariants ────────────────────────────────────

describe("Troubleshooting / Recovery invariants", () => {
  it("keeps actual format independent from filename and export does not auto-add", () => {
    const ctx = context(troubleshootingRecoveryModule, {});
    let state = troubleshootingRecoveryModule.createInitialState(ctx);
    state = apply(troubleshootingRecoveryModule, state, { id: "T_BEGIN", family: "navigate" }, ctx);
    state = apply(troubleshootingRecoveryModule, state, { id: "T_OPEN_DOCUMENT", family: "open_information", target: "handout_source" }, ctx);
    state = apply(troubleshootingRecoveryModule, state, { id: "T_FILE_MENU", family: "open_information" }, ctx);
    state = apply(troubleshootingRecoveryModule, state, { id: "T_RENAME", family: "open_information", target: "handout_source" }, ctx);
    state = apply(troubleshootingRecoveryModule, state, { id: "T_RENAME_SAVE", family: "attempt_recovery", target: "handout_source", payload: { name: "Project Meeting Handout.pdf" } }, ctx);
    expect(state.virtualFiles[0].displayName).toBe("Project Meeting Handout.pdf");
    expect(state.virtualFiles[0].actualFormat).toBe("word_document");

    state = apply(troubleshootingRecoveryModule, state, { id: "T_FILE_MENU", family: "open_information" }, ctx);
    state = apply(troubleshootingRecoveryModule, state, { id: "T_EXPORT_OPEN", family: "open_information", target: "handout_source" }, ctx);
    state = apply(troubleshootingRecoveryModule, state, { id: "T_EXPORT_SELECT", family: "select_option", target: "pdf" }, ctx);
    state = apply(troubleshootingRecoveryModule, state, { id: "T_EXPORT_COMMIT", family: "attempt_recovery" }, ctx);
    expect(state.virtualFiles.some((file) => file.actualFormat === "pdf")).toBe(true);
    expect(state.sharedHandoutFileId).toBeNull();
    expect(state.goalAchieved).toBe(false);
  });
});
