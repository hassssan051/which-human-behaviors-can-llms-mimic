import { describe, expect, it } from "vitest";
import { runWorkflowFixtures } from "./core/fixtures";
import type { RunContext, SemanticAction, WorkflowModule, WorkflowState } from "./core/types";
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
