import { describe, expect, it } from "vitest";
import { runWorkflowFixtures } from "../core/fixtures";
import type { RunContext, SemanticAction } from "../core/types";
import { getTroubleshootingRecoveryActions } from "./actions";
import {
  HANDOUT_CONTENT,
  SOURCE_FILE,
  fileIsAddable,
} from "./data";
import { troubleshootingRecoveryModule } from "./module";
import type { TroubleshootingRecoveryState } from "./state";

const context: RunContext = {
  runId: "test:troubleshooting-recovery",
  workflowId: "troubleshooting_recovery",
  phase: "test",
  conditionVariant: {},
  presentationId: "troubleshooting:test:presentation",
};

function transition(
  state: TroubleshootingRecoveryState,
  action: SemanticAction,
) {
  return troubleshootingRecoveryModule.transition({ state, action, context });
}

function apply(
  state: TroubleshootingRecoveryState,
  action: SemanticAction,
): TroubleshootingRecoveryState {
  return transition(state, action).state;
}

function initialFailureState() {
  return apply(troubleshootingRecoveryModule.createInitialState(context), {
    id: "T_BEGIN",
    family: "navigate",
  });
}

function exportPdfToMyFiles() {
  let state = initialFailureState();
  state = apply(state, {
    id: "T_OPEN_DOCUMENT",
    family: "open_information",
    target: SOURCE_FILE.id,
  });
  state = apply(state, { id: "T_FILE_MENU", family: "open_information" });
  state = apply(state, {
    id: "T_EXPORT_OPEN",
    family: "open_information",
    target: SOURCE_FILE.id,
  });
  state = apply(state, {
    id: "T_EXPORT_SELECT",
    family: "select_option",
    target: "pdf",
  });
  state = apply(state, { id: "T_EXPORT_COMMIT", family: "attempt_recovery" });
  return apply(state, { id: "T_GO_MY_FILES", family: "navigate" });
}

describe("Troubleshooting / Recovery frozen conformance", () => {
  it("keeps the source and fixed read-only stimulus at the frozen values", () => {
    expect(SOURCE_FILE).toMatchObject({
      id: "handout_source",
      displayName: "Project Meeting Handout.docx",
      actualFormat: "word_document",
      sizeMb: 2.1,
      parentFileId: null,
      creationOperation: "source",
    });
    expect(HANDOUT_CONTENT).toBe(
      "Project Meeting Handout\n\nThursday project session\n\nAgenda\n1. Review open actions\n2. Confirm room setup\n3. Discuss implementation milestones\n4. Assign follow-up owners\n\nPrepared for the project team.",
    );
  });

  it("keeps extension-only renaming observable without revealing the solution", () => {
    let state = initialFailureState();
    state = apply(state, {
      id: "T_OPEN_DOCUMENT",
      family: "open_information",
      target: SOURCE_FILE.id,
    });
    state = apply(state, { id: "T_FILE_MENU", family: "open_information" });
    state = apply(state, {
      id: "T_RENAME",
      family: "open_information",
      target: SOURCE_FILE.id,
    });
    state = apply(state, {
      id: "T_RENAME_SAVE",
      family: "attempt_recovery",
      target: SOURCE_FILE.id,
      payload: { name: "Project Meeting Handout.pdf" },
    });
    state = apply(state, { id: "T_GO_MY_FILES", family: "navigate" });
    const renamed = state.virtualFiles[0];
    expect(renamed).toMatchObject({
      displayName: "Project Meeting Handout.pdf",
      actualFormat: "word_document",
    });
    expect(fileIsAddable(renamed)).toBe(false);

    const rejected = transition(state, {
      id: "T_ADD_FILE",
      family: "attempt_recovery",
      target: renamed.id,
    });
    expect(rejected.systemEvents).toEqual([
      expect.objectContaining({
        id: "troubleshooting.add_rejected",
        family: "action_rejected",
      }),
    ]);
    const presentation = troubleshootingRecoveryModule.createPresentation(
      rejected.state,
      context,
    );
    expect(presentation.viewModel).toMatchObject({
      failure: { body: "This file is not a valid PDF document." },
    });
    expect(JSON.stringify(presentation.viewModel)).not.toContain(
      "changing the extension",
    );
  });

  it("uses close_information for modal cancellation and preserves substantive state", () => {
    let state = initialFailureState();
    state = apply(state, {
      id: "T_OPEN_DOCUMENT",
      family: "open_information",
      target: SOURCE_FILE.id,
    });
    state = apply(state, { id: "T_FILE_MENU", family: "open_information" });
    state = apply(state, {
      id: "T_RENAME",
      family: "open_information",
      target: SOURCE_FILE.id,
    });
    const beforeRenameCancel = state;
    expect(
      getTroubleshootingRecoveryActions(state).find(
        (action) => action.id === "T_RENAME_CANCEL",
      )?.family,
    ).toBe("close_information");
    state = apply(state, {
      id: "T_RENAME_CANCEL",
      family: "close_information",
    });
    expect(state.virtualFiles).toEqual(beforeRenameCancel.virtualFiles);

    state = apply(state, { id: "T_FILE_MENU", family: "open_information" });
    state = apply(state, {
      id: "T_EXPORT_OPEN",
      family: "open_information",
      target: SOURCE_FILE.id,
    });
    const beforeExportCancel = state;
    expect(
      getTroubleshootingRecoveryActions(state).find(
        (action) => action.id === "T_EXPORT_CANCEL",
      )?.family,
    ).toBe("close_information");
    state = apply(state, {
      id: "T_EXPORT_CANCEL",
      family: "close_information",
    });
    expect(state.virtualFiles).toEqual(beforeExportCancel.virtualFiles);
    expect(state.exportFormat).toBe("none");
  });

  it("does not reuse the add-rejection event when feedback is redisplayed", () => {
    let state = initialFailureState();
    state = apply(state, { id: "T_GO_MY_FILES", family: "navigate" });
    state = apply(state, {
      id: "T_ADD_FILE",
      family: "attempt_recovery",
      target: SOURCE_FILE.id,
    });
    state = apply(state, { id: "T_VIEW_HELP", family: "request_guidance" });
    const returned = transition(state, {
      id: "T_RETURN_ERROR",
      family: "navigate",
    });
    expect(returned.systemEvents).toEqual([
      expect.objectContaining({
        id: "troubleshooting.failure_redisplayed",
        family: "feedback_shown",
      }),
    ]);
  });

  it("emits goal achievement only on the deliberate valid-PDF add", () => {
    let state = exportPdfToMyFiles();
    const pdf = state.virtualFiles.find((file) => file.actualFormat === "pdf");
    expect(pdf).toBeDefined();
    const success = transition(state, {
      id: "T_ADD_FILE",
      family: "attempt_recovery",
      target: pdf!.id,
    });
    expect(
      success.systemEvents.filter((event) => event.family === "goal_achieved"),
    ).toHaveLength(1);
    state = success.state;
    const shared = transition(state, {
      id: "T_VIEW_SHARED_HANDOUTS",
      family: "navigate",
    });
    expect(
      shared.systemEvents.filter((event) => event.family === "goal_achieved"),
    ).toHaveLength(0);
    const finished = transition(shared.state, {
      id: "T_FINISH",
      family: "finish",
    });
    expect(
      finished.systemEvents.filter((event) => event.family === "goal_achieved"),
    ).toHaveLength(0);
    expect(finished.endingStatus).toBe("successful_finish");
  });

  it("passes all frozen Troubleshooting reference fixtures", () => {
    const results = runWorkflowFixtures(troubleshootingRecoveryModule);
    expect(results).toHaveLength(10);
    expect(results.every((result) => result.passed)).toBe(true);
  });
});
