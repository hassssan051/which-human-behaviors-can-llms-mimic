import { describe, expect, it } from "vitest";
import { runWorkflowFixtures } from "./core/fixtures";
import { deriveExposureSummaries } from "./core/exposure";
import { createObservation } from "./core/observation";
import type { JsonValue, RunContext, SemanticAction, WorkflowModule, WorkflowState } from "./core/types";
import { courseConfigurationModule } from "./course-configuration/module";
import {
  COURSE_REQUIREMENTS,
  COURSE_TOUR_HIGHLIGHT_TARGETS,
  COURSE_TOUR_STEPS,
} from "./course-configuration/content";
import {
  COURSE_REQUIRED_SETTING_COUNT,
  COURSE_UNCONSTRAINED_SETTING_COUNT,
  courseRequiredMatchCount,
} from "./course-configuration/state";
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
    // v1.1: Sort is the fifth required setting — must also be set before readiness is achievable
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_SORT_ORDER", family: "change_value", target: "sortOrder", before: "Manual", after: "Due date" }, ctx);
    // 5/5 set but workspaceReady is still false (requires actor-initiated Check)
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

describe("server-side information availability", () => {
  it("records Course collapsed Display controls as available without leaking them into the actor representation", () => {
    const ctx = context(courseConfigurationModule, {});
    let state = courseConfigurationModule.createInitialState(ctx);
    state = apply(courseConfigurationModule, state, { id: "C_BEGIN", family: "navigate" }, ctx);
    const workshopPresentation = courseConfigurationModule.createPresentation(state, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_OPEN_BOARD", family: "navigate" }, ctx);
    const boardPresentation = courseConfigurationModule.createPresentation(state, ctx);
    const hiddenControls = ["course.control.completed_cards", "course.control.due_dates", "course.control.card_size", "course.control.labels"];
    const availability = courseConfigurationModule.getAvailableInformationIds(state, ctx);
    expect(boardPresentation.exposedInformationIds).not.toEqual(expect.arrayContaining(hiddenControls));
    expect(availability).toEqual(expect.arrayContaining(hiddenControls));
    expect("availableInformationIds" in boardPresentation).toBe(false);
    expect(JSON.stringify(boardPresentation.viewModel)).not.toContain("course.control.completed_cards");
    const leave = courseConfigurationModule.transition({ state, action: { id: "C_RETURN_WORKSHOP", family: "navigate" }, context: ctx });
    const observation = createObservation({
      runId: ctx.runId,
      workflowId: ctx.workflowId,
      observationIndex: 1,
      stateBefore: state,
      stateAfter: leave.state,
      presentation: boardPresentation,
      availableInformationIds: availability,
      representationEvidenceId: "test:board",
      actorAction: { id: "C_RETURN_WORKSHOP", family: "navigate" },
      systemEvents: leave.systemEvents,
      beforeStatus: courseConfigurationModule.getResearchStatus(state),
      afterStatus: courseConfigurationModule.getResearchStatus(leave.state),
      goalAchievedEverBefore: false,
    });
    expect(deriveExposureSummaries([observation], hiddenControls).map((summary) => summary.status)).toEqual([
      "available_not_exposed", "available_not_exposed", "available_not_exposed", "available_not_exposed",
    ]);
    const opened = courseConfigurationModule.transition({ state, action: { id: "C_DISPLAY_OPEN", family: "open_information", target: "display" }, context: ctx }).state;
    const openedPresentation = courseConfigurationModule.createPresentation(opened, ctx);
    expect(openedPresentation.exposedInformationIds).toEqual(expect.arrayContaining(hiddenControls));
    expect(courseConfigurationModule.getAvailableInformationIds(opened, ctx)).toEqual(expect.arrayContaining(hiddenControls));
    expect(workshopPresentation.exposedInformationIds).not.toContain("course.control.completed_cards");
  });

  it("marks only one-action Information room-detail section disclosures as available", () => {
    const ctx = context(informationDecisionModule, { roomOrderVariant: "R1" });
    let state = informationDecisionModule.createInitialState(ctx);
    state = apply(informationDecisionModule, state, { id: "I_BEGIN", family: "navigate" }, ctx);
    const finderAvailability = informationDecisionModule.getAvailableInformationIds(state, ctx);
    expect(finderAvailability).toContain("information.room.juniper.section.technology");
    expect(finderAvailability).not.toContain("information.room.juniper.integrated_video_calling");
    state = apply(informationDecisionModule, state, { id: "I_VIEW_DETAILS", family: "open_information", target: "juniper" }, ctx);
    const presentation = informationDecisionModule.createPresentation(state, ctx);
    const availability = informationDecisionModule.getAvailableInformationIds(state, ctx);
    const collapsedFields = [
      "information.room.juniper.integrated_video_calling",
      "information.room.juniper.physical_writable_surface",
      "information.room.juniper.step_free_access",
      "information.room.juniper.external_visitors",
    ];
    expect(presentation.exposedInformationIds).not.toEqual(expect.arrayContaining(collapsedFields));
    expect(availability).toEqual(expect.arrayContaining(collapsedFields));
    expect(availability).not.toContain("information.room.harbor.integrated_video_calling");
  });

  it("keeps Troubleshooting File and Export opportunities one action ahead only", () => {
    const ctx = context(troubleshootingRecoveryModule, {});
    let state = troubleshootingRecoveryModule.createInitialState(ctx);
    state = apply(troubleshootingRecoveryModule, state, { id: "T_BEGIN", family: "navigate" }, ctx);
    state = apply(troubleshootingRecoveryModule, state, { id: "T_OPEN_DOCUMENT", family: "open_information", target: "handout_source" }, ctx);
    const documentPresentation = troubleshootingRecoveryModule.createPresentation(state, ctx);
    expect(documentPresentation.exposedInformationIds).not.toContain("troubleshooting.file_menu");
    expect(troubleshootingRecoveryModule.getAvailableInformationIds(state, ctx)).toContain("troubleshooting.file_menu");
    expect(troubleshootingRecoveryModule.getAvailableInformationIds(state, ctx)).not.toContain("troubleshooting.export_dialog");
    state = apply(troubleshootingRecoveryModule, state, { id: "T_FILE_MENU", family: "open_information" }, ctx);
    const menuPresentation = troubleshootingRecoveryModule.createPresentation(state, ctx);
    expect(menuPresentation.exposedInformationIds).not.toContain("troubleshooting.export_dialog");
    expect(troubleshootingRecoveryModule.getAvailableInformationIds(state, ctx)).toContain("troubleshooting.export_dialog");
    state = apply(troubleshootingRecoveryModule, state, { id: "T_EXPORT_OPEN", family: "open_information", target: "handout_source" }, ctx);
    expect(troubleshootingRecoveryModule.createPresentation(state, ctx).exposedInformationIds).toContain("troubleshooting.export_dialog");
    expect(troubleshootingRecoveryModule.getAvailableInformationIds(state, ctx)).not.toContain("troubleshooting.export_result");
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

  it("exposes the five requirement information IDs on C-S1", () => {
    const p = workshopPresentation();
    expect(p.exposedInformationIds).toContain("course.requirement.view");
    expect(p.exposedInformationIds).toContain("course.requirement.group");
    expect(p.exposedInformationIds).toContain("course.requirement.completed");
    expect(p.exposedInformationIds).toContain("course.requirement.due_dates");
    expect(p.exposedInformationIds).toContain("course.requirement.sort");
  });

  it("exposes outcome sentences (not literal mappings) in the workshop view model", () => {
    const p = workshopPresentation();
    const vm = p.viewModel as { workshop?: { requirements: Array<{ text: string; emphasis: string }> } };
    const texts = vm.workshop?.requirements.map((r) => r.text) ?? [];
    expect(texts).toContain("Use the board layout.");
    expect(texts).toContain("Organize work by status.");
    expect(texts).toContain("Keep completed work out of view.");
    expect(texts).toContain("Make each card's due date visible.");
    expect(texts).toContain("Within each status group, show work that is due sooner first.");
    // Must NOT expose literal setting→value mappings
    const raw = JSON.stringify(vm);
    expect(raw).not.toContain("Sort cards = Due date");
    expect(raw).not.toContain("\"label\":\"Sort\"");
    expect(raw).not.toContain("\"value\":\"Due date\"");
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
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_SORT_ORDER", family: "change_value", target: "sortOrder", before: "Manual", after: "Due date" }, ctx);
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

describe("Course v1.1 runtime behavior", () => {
  function s2State() {
    const ctx = context(courseConfigurationModule, {});
    let state = courseConfigurationModule.createInitialState(ctx);
    state = apply(courseConfigurationModule, state, { id: "C_BEGIN", family: "navigate" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_OPEN_BOARD", family: "navigate" }, ctx);
    return { state, ctx };
  }

  it("evaluates required settings correctly (initial = 0, first 4 + manual = 4, all 5 = 5)", () => {
    const { state, ctx } = s2State();
    // 1. Initial required match count is 0
    expect(courseConfigurationModule.transition({ state, action: { id: "C_CHECK_SETUP", family: "verify" }, context: ctx }).state.checkFeedback).toBe("not_ready_0");

    // 8. First four old required settings + Manual = 4/5
    let s = apply(courseConfigurationModule, state, { id: "C_CHANGE_VIEW", family: "change_value", target: "view", before: "List", after: "Board" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_GROUP_BY", family: "change_value", target: "groupBy", before: "Assignee", after: "Status" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_DISPLAY_OPEN", family: "open_information", target: "display" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_COMPLETED_CARDS", family: "change_value", target: "completedCards", before: "Shown", after: "Hidden" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_DUE_DATES", family: "change_value", target: "dueDates", before: "Hidden", after: "Shown" }, ctx);

    const check4 = courseConfigurationModule.transition({ state: s, action: { id: "C_CHECK_SETUP", family: "verify" }, context: ctx }).state;
    expect(check4.checkFeedback).toBe("not_ready_4");
    expect(check4.workspaceReady).toBe(false);

    // 9. All five required values = 5/5
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_SORT_ORDER", family: "change_value", target: "sortOrder", before: "Manual", after: "Due date" }, ctx);
    // 10. 5/5 does not auto-set readiness
    expect(s.workspaceReady).toBe(false);

    // 12. Check at 5/5 succeeds
    const check5 = courseConfigurationModule.transition({ state: s, action: { id: "C_CHECK_SETUP", family: "verify" }, context: ctx }).state;
    expect(check5.workspaceReady).toBe(true);
    expect(check5.checkFeedback).toBe("ready");
  });

  it("handles unconstrained and non-matching sort correctly", () => {
    const { state, ctx } = s2State();
    let s = state;
    s = apply(courseConfigurationModule, s, { id: "C_DISPLAY_OPEN", family: "open_information", target: "display" }, ctx);
    // 3. Card size is not required
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_CARD_SIZE", family: "change_value", target: "cardSize", before: "Medium", after: "Large" }, ctx);
    // 4. Show labels is not required
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_LABELS", family: "change_value", target: "labels", before: "Shown", after: "Hidden" }, ctx);
    expect(courseConfigurationModule.transition({ state: s, action: { id: "C_CHECK_SETUP", family: "verify" }, context: ctx }).state.checkFeedback).toBe("not_ready_0");

    // 6. Sort Priority does not match
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_SORT_ORDER", family: "change_value", target: "sortOrder", before: "Manual", after: "Priority" }, ctx);
    expect(courseConfigurationModule.transition({ state: s, action: { id: "C_CHECK_SETUP", family: "verify" }, context: ctx }).state.checkFeedback).toBe("not_ready_0");

    // 7. Sort Due date DOES match
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_SORT_ORDER", family: "change_value", target: "sortOrder", before: "Priority", after: "Due date" }, ctx);
    expect(courseConfigurationModule.transition({ state: s, action: { id: "C_CHECK_SETUP", family: "verify" }, context: ctx }).state.checkFeedback).toBe("not_ready_1");
  });

  it("handles post-readiness sort change deterministically", () => {
    const { state, ctx } = s2State();
    let s = apply(courseConfigurationModule, state, { id: "C_CHANGE_VIEW", family: "change_value", target: "view", before: "List", after: "Board" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_GROUP_BY", family: "change_value", target: "groupBy", before: "Assignee", after: "Status" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_DISPLAY_OPEN", family: "open_information", target: "display" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_COMPLETED_CARDS", family: "change_value", target: "completedCards", before: "Shown", after: "Hidden" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_DUE_DATES", family: "change_value", target: "dueDates", before: "Hidden", after: "Shown" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_SORT_ORDER", family: "change_value", target: "sortOrder", before: "Manual", after: "Due date" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHECK_SETUP", family: "verify" }, ctx);
    expect(s.workspaceReady).toBe(true);

    // 14. Sort change away after readiness invalidates readiness
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_SORT_ORDER", family: "change_value", target: "sortOrder", before: "Due date", after: "Priority" }, ctx);
    expect(s.workspaceReady).toBe(false);
    expect(s.checkFeedback).toBe("setup_changed");

    // 15. Restoring Sort does not restore readiness
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_SORT_ORDER", family: "change_value", target: "sortOrder", before: "Priority", after: "Due date" }, ctx);
    expect(s.workspaceReady).toBe(false);
    expect(s.checkFeedback).toBe("none");

    // 16. Rechecking after restore restores readiness
    s = apply(courseConfigurationModule, s, { id: "C_CHECK_SETUP", family: "verify" }, ctx);
    expect(s.workspaceReady).toBe(true);
  });

  it("handles post-readiness unconstrained setting changes properly", () => {
    const { state, ctx } = s2State();
    let s = apply(courseConfigurationModule, state, { id: "C_CHANGE_VIEW", family: "change_value", target: "view", before: "List", after: "Board" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_GROUP_BY", family: "change_value", target: "groupBy", before: "Assignee", after: "Status" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_DISPLAY_OPEN", family: "open_information", target: "display" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_COMPLETED_CARDS", family: "change_value", target: "completedCards", before: "Shown", after: "Hidden" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_DUE_DATES", family: "change_value", target: "dueDates", before: "Hidden", after: "Shown" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_SORT_ORDER", family: "change_value", target: "sortOrder", before: "Manual", after: "Due date" }, ctx);
    s = apply(courseConfigurationModule, s, { id: "C_CHECK_SETUP", family: "verify" }, ctx);

    // 17. Card size change preserves readiness
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_CARD_SIZE", family: "change_value", target: "cardSize", before: "Medium", after: "Large" }, ctx);
    expect(s.workspaceReady).toBe(true);

    // 18. Show labels change preserves readiness
    s = apply(courseConfigurationModule, s, { id: "C_CHANGE_LABELS", family: "change_value", target: "labels", before: "Shown", after: "Hidden" }, ctx);
    expect(s.workspaceReady).toBe(true);
  });
});

describe("Course v1.1 presentation and parity", () => {
  function s2State() {
    const ctx = context(courseConfigurationModule, {});
    let state = courseConfigurationModule.createInitialState(ctx);
    state = apply(courseConfigurationModule, state, { id: "C_BEGIN", family: "navigate" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_OPEN_BOARD", family: "navigate" }, ctx);
    return { state, ctx };
  }

  function boardModel(state: ReturnType<typeof courseConfigurationModule.createInitialState>, ctx: RunContext) {
    return courseConfigurationModule.createPresentation(state, ctx).viewModel as {
      screen: string;
      board: {
        displayOpen: boolean;
        completedCards?: string;
        dueDates?: string;
        cardSize?: string;
        labels?: string;
        groups: Array<{ key: string; cards: Array<{ title: string; due?: string }> }>;
      };
      tour?: { step: number; title: string; body: string };
      feedback?: { title: string; body: string };
    };
  }

  const groupTitles = (
    model: ReturnType<typeof boardModel>,
    group: string,
  ) => model.board.groups.find((item) => item.key === group)?.cards.map((card) => card.title) ?? [];

  it("uses five required and two unconstrained settings without magic-count drift", () => {
    expect(COURSE_REQUIRED_SETTING_COUNT).toBe(5);
    expect(COURSE_UNCONSTRAINED_SETTING_COUNT).toBe(2);
  });

  it("rejects Display-subcontrol transitions while Display is collapsed", () => {
    const { state, ctx } = s2State();
    expect(() => apply(courseConfigurationModule, state, {
      id: "C_CHANGE_DUE_DATES",
      family: "change_value",
      target: "dueDates",
      before: "Hidden",
      after: "Shown",
    }, ctx)).toThrow("dueDates cannot be changed while Display is collapsed");
  });

  it("orders the visible In progress group deterministically for Manual and Due date", () => {
    const { state: initial, ctx } = s2State();
    let state = initial;
    state = apply(courseConfigurationModule, state, {
      id: "C_CHANGE_GROUP_BY",
      family: "change_value",
      target: "groupBy",
      before: "Assignee",
      after: "Status",
    }, ctx);

    const manual = boardModel(state, ctx);
    expect(groupTitles(manual, "In progress")).toEqual([
      "Prepare slides",
      "Collect examples",
    ]);

    state = apply(courseConfigurationModule, state, {
      id: "C_CHANGE_SORT_ORDER",
      family: "change_value",
      target: "sortOrder",
      before: "Manual",
      after: "Due date",
    }, ctx);
    const byDueDate = boardModel(state, ctx);
    expect(groupTitles(byDueDate, "In progress")).toEqual([
      "Collect examples",
      "Prepare slides",
    ]);
  });

  it("keeps due-date sorting independent from due-date visibility", () => {
    const { state: initial, ctx } = s2State();
    let state = apply(courseConfigurationModule, initial, {
      id: "C_CHANGE_GROUP_BY",
      family: "change_value",
      target: "groupBy",
      before: "Assignee",
      after: "Status",
    }, ctx);
    state = apply(courseConfigurationModule, state, {
      id: "C_CHANGE_SORT_ORDER",
      family: "change_value",
      target: "sortOrder",
      before: "Manual",
      after: "Due date",
    }, ctx);

    const hidden = boardModel(state, ctx);
    expect(groupTitles(hidden, "In progress")).toEqual([
      "Collect examples",
      "Prepare slides",
    ]);
    expect(hidden.board.groups.flatMap((group) => group.cards).every((card) => !("due" in card))).toBe(true);

    state = apply(courseConfigurationModule, state, { id: "C_DISPLAY_OPEN", family: "open_information", target: "display" }, ctx);
    state = apply(courseConfigurationModule, state, {
      id: "C_CHANGE_DUE_DATES",
      family: "change_value",
      target: "dueDates",
      before: "Hidden",
      after: "Shown",
    }, ctx);
    const shown = boardModel(state, ctx);
    expect(groupTitles(shown, "In progress")).toEqual(groupTitles(hidden, "In progress"));
    expect(shown.board.groups.flatMap((group) => group.cards).every((card) => typeof card.due === "string")).toBe(true);
  });

  it("preserves the Display-open board underlay and exposure parity during Tour", () => {
    const { state: initial, ctx } = s2State();
    let state = apply(courseConfigurationModule, initial, { id: "C_DISPLAY_OPEN", family: "open_information", target: "display" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_TOUR_START", family: "request_guidance" }, ctx);
    const presentation = courseConfigurationModule.createPresentation(state, ctx);
    const model = boardModel(state, ctx);

    expect(model.screen).toBe("tour");
    expect(model.board).toMatchObject({
      displayOpen: true,
      completedCards: "Shown",
      dueDates: "Hidden",
      cardSize: "Medium",
      labels: "Shown",
    });
    expect(presentation.exposedInformationIds).toEqual(expect.arrayContaining([
      ...COURSE_REQUIREMENTS.map((requirement) => requirement.id),
      "course.board.content",
      "course.control.view",
      "course.control.group",
      "course.control.display",
      "course.control.sort",
      "course.control.tour",
      "course.control.check",
      "course.control.return",
      "course.control.completed_cards",
      "course.control.due_dates",
      "course.control.card_size",
      "course.control.labels",
      "course.tour.step.1",
    ]));
    const actionIds = presentation.actions.map((action) => action.id);
    expect(actionIds).toEqual([
      "C_TOUR_NEXT",
      "C_TOUR_EXIT",
      "C_FINISH",
      "C_ABANDON",
    ]);
  });

  it("keeps collapsed Display subcontrols absent from the Tour underlay", () => {
    const { state: initial, ctx } = s2State();
    const state = apply(courseConfigurationModule, initial, { id: "C_TOUR_START", family: "request_guidance" }, ctx);
    const presentation = courseConfigurationModule.createPresentation(state, ctx);
    const model = boardModel(state, ctx);
    expect(model.board.displayOpen).toBe(false);
    expect(model.board).not.toHaveProperty("dueDates");
    expect(presentation.exposedInformationIds).not.toContain("course.control.due_dates");
  });

  it("keeps Tour step 4 neutral and maps all six highlights to their controls", () => {
    expect(COURSE_TOUR_STEPS).toHaveLength(6);
    expect(COURSE_TOUR_STEPS[3]).toMatchObject({
      title: "Sort cards",
      body: "Changes the ordering of cards.",
    });
    expect(COURSE_TOUR_STEPS[3].body.toLowerCase()).not.toMatch(/due date|required|workshop needs/);
    expect(COURSE_TOUR_HIGHLIGHT_TARGETS).toEqual([
      "view",
      "groupBy",
      "display",
      "sortOrder",
      "check",
      "return",
    ]);
  });

  it("keeps Course module and presentation provenance in exact agreement", () => {
    const { state, ctx } = s2State();
    const presentation = courseConfigurationModule.createPresentation(state, ctx);
    expect(presentation.workflowVersion).toBe(courseConfigurationModule.metadata.workflowVersion);
    expect(presentation.observationSchemaVersion).toBe(courseConfigurationModule.metadata.observationSchemaVersion);
    expect(presentation.representationVersion).toBe(courseConfigurationModule.metadata.representationVersion);
  });

  it("does not infer readiness from a correct five-setting configuration", () => {
    const { state: initial, ctx } = s2State();
    let state = apply(courseConfigurationModule, initial, { id: "C_CHANGE_VIEW", family: "change_value", target: "view", before: "List", after: "Board" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_GROUP_BY", family: "change_value", target: "groupBy", before: "Assignee", after: "Status" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_DISPLAY_OPEN", family: "open_information", target: "display" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_COMPLETED_CARDS", family: "change_value", target: "completedCards", before: "Shown", after: "Hidden" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_DUE_DATES", family: "change_value", target: "dueDates", before: "Hidden", after: "Shown" }, ctx);
    state = apply(courseConfigurationModule, state, { id: "C_CHANGE_SORT_ORDER", family: "change_value", target: "sortOrder", before: "Manual", after: "Due date" }, ctx);
    expect(courseRequiredMatchCount(state)).toBe(COURSE_REQUIRED_SETTING_COUNT);
    expect(state.workspaceReady).toBe(false);
  });
});
