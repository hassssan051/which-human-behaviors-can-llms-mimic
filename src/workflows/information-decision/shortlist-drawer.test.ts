import { describe, expect, it } from "vitest";
import { runWorkflowFixtures } from "../core/fixtures";
import type { RunContext, SemanticAction } from "../core/types";
import { THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION } from "../core/versions";
import { getInformationDecisionActions } from "./actions";
import { informationDecisionFixtures } from "./fixtures";
import { informationDecisionMeasureManifest, informationDecisionObservationManifest } from "./manifest";
import { informationDecisionModule } from "./module";
import { createInformationDecisionPresentation } from "./presentation";
import type { InformationDecisionState } from "./state";

const context: RunContext = {
  runId: "test:shortlist-drawer",
  workflowId: "information_decision",
  phase: "test",
  conditionVariant: { roomOrderVariant: "R1" },
  presentationId: "p1",
};

function apply(state: InformationDecisionState, action: SemanticAction) {
  return informationDecisionModule.transition({ state, action, context }).state;
}

function finder() {
  return apply(informationDecisionModule.createInitialState(context), {
    id: "I_BEGIN",
    family: "navigate",
  });
}

describe("Information shortlist drawer conformance", () => {
  it("removes I-S3 and registers the drawer parameter and explicit action families", () => {
    const state = finder();
    expect(informationDecisionObservationManifest.stateIds).not.toContain("I-S3");
    expect(informationDecisionObservationManifest.stateParameterIds).toContain("shortlistOpen");
    expect(state.shortlistOpen).toBe(false);
    expect(getInformationDecisionActions(state).find((action) => action.id === "I_OPEN_SHORTLIST")?.family).toBe("open_information");
    const open = apply(state, { id: "I_OPEN_SHORTLIST", family: "open_information" });
    expect(getInformationDecisionActions(open).find((action) => action.id === "I_CLOSE_SHORTLIST")?.family).toBe("close_information");
  });

  it("opens and closes without changing the underlying Finder or Details state", () => {
    let state = finder();
    state = apply(state, { id: "I_SET_FILTER", family: "apply_filter", target: "capacity", after: "8+" });
    state = apply(state, { id: "I_SHORTLIST_ADD", family: "add_to_set", target: "juniper" });
    const before = state;
    const open = apply(state, { id: "I_OPEN_SHORTLIST", family: "open_information" });
    expect(open).toEqual({ ...before, shortlistOpen: true });
    const closed = apply(open, { id: "I_CLOSE_SHORTLIST", family: "close_information" });
    expect(closed).toEqual(before);

    state = apply(before, { id: "I_VIEW_DETAILS", family: "open_information", target: "juniper" });
    state = apply(state, { id: "I_OPEN_SECTION", family: "open_information", target: "technology" });
    const detailBefore = state;
    const detailOpen = apply(state, { id: "I_OPEN_SHORTLIST", family: "open_information" });
    expect(apply(detailOpen, { id: "I_CLOSE_SHORTLIST", family: "close_information" })).toEqual(detailBefore);
  });

  it("limits drawer actions, rejects underlying controls, and preserves review return", () => {
    const base = finder();
    const state: InformationDecisionState = {
      ...base,
      shortlist: ["juniper", "willow"],
      primaryRoom: "juniper",
      selectionMode: "backup",
      reviewReturnAvailable: true,
      searchOrigin: "add_backup",
      shortlistOpen: true,
    };
    const actions = getInformationDecisionActions(state);
    expect(actions.some((action) => action.id === "I_SET_FILTER" || action.id === "I_TOGGLE_BRIEF")).toBe(false);
    expect(actions.some((action) => action.id === "I_RETURN_REVIEW")).toBe(true);
    expect(actions.some((action) => action.id === "I_SELECT_BACKUP" && action.target === "juniper")).toBe(false);
    expect(actions.some((action) => action.id === "I_SELECT_BACKUP" && action.target === "willow")).toBe(true);
    expect(() => apply(state, { id: "I_SET_FILTER", family: "apply_filter", target: "capacity", after: "10+" })).toThrow("Underlying controls");

    const primaryActions = getInformationDecisionActions({
      ...base,
      shortlist: ["willow"],
      shortlistOpen: true,
    });
    expect(primaryActions.some((action) => action.id === "I_SELECT_PRIMARY" && action.target === "willow")).toBe(true);

    const reviewBase: InformationDecisionState = {
      ...base,
      stateId: "I-S4",
      primaryRoom: "juniper",
    };
    const searchEpisodes = [
      apply(reviewBase, { id: "I_CHANGE_PRIMARY", family: "navigate" }),
      apply(reviewBase, { id: "I_ADD_BACKUP_MODE", family: "navigate" }),
      apply({ ...reviewBase, backupRoom: "willow" }, { id: "I_CHANGE_BACKUP_MODE", family: "navigate" }),
    ];
    for (const episode of searchEpisodes) {
      const drawer = apply(episode, { id: "I_OPEN_SHORTLIST", family: "open_information" });
      expect(getInformationDecisionActions(drawer).some((action) => action.id === "I_RETURN_REVIEW")).toBe(true);
    }
  });

  it("exposes summary-only drawer information and resets only detail entry state", () => {
    let state = finder();
    state = apply(state, { id: "I_SHORTLIST_ADD", family: "add_to_set", target: "juniper" });
    const closedPresentation = createInformationDecisionPresentation(state, context);
    expect(closedPresentation.exposedInformationIds).not.toContain("information.shortlist.membership");
    expect(informationDecisionModule.getAvailableInformationIds(state, context)).toContain("information.shortlist.membership");
    const openResult = informationDecisionModule.transition({
      state,
      action: { id: "I_OPEN_SHORTLIST", family: "open_information" },
      context,
    });
    expect(openResult.systemEvents.map((event) => event.id)).toEqual(["information.shortlist_opened"]);
    state = openResult.state;
    const presentation = createInformationDecisionPresentation(state, context);
    expect(presentation.exposedInformationIds).toContain("information.shortlist.membership");
    expect(presentation.exposedInformationIds).toContain("information.room.juniper.capacity");
    expect(presentation.exposedInformationIds.some((id) => id.includes("integrated_video_calling") || id.includes("external_visitors"))).toBe(false);
    const details = apply(state, { id: "I_VIEW_DETAILS", family: "open_information", target: "juniper" });
    expect(details.stateId).toBe("I-S2");
    expect(details.currentRoom).toBe("juniper");
    expect(details.expandedSections).toEqual(["overview"]);
    expect(details.shortlistOpen).toBe(false);
    expect(details.shortlist).toEqual(["juniper"]);
    const closeResult = informationDecisionModule.transition({
      state,
      action: { id: "I_CLOSE_SHORTLIST", family: "close_information" },
      context,
    });
    expect(closeResult.systemEvents.map((event) => event.id)).toEqual(["information.shortlist_closed"]);
  });

  it("keeps frozen shortlist measures and the revised I-R4 fixture", () => {
    expect(informationDecisionMeasureManifest.definitions.find((item) => item.id === "shortlist_use")?.description).toBe("Whether any room was shortlisted before first primary.");
    expect(informationDecisionMeasureManifest.definitions.find((item) => item.id === "shortlist_breadth_preprimary")?.description).toBe("Distinct rooms shortlisted before first primary divided by seven.");
    expect(informationDecisionFixtures.find((fixture) => fixture.id === "I-R4")?.actions.find((action) => action.id === "I_OPEN_SHORTLIST")?.family).toBe("open_information");
    const fixtureIndex = informationDecisionFixtures.findIndex((fixture) => fixture.id === "I-R4");
    expect(runWorkflowFixtures(informationDecisionModule)[fixtureIndex]?.passed).toBe(true);
  });

  it("uses the revised versions only after conformance is ready", () => {
    const presentation = createInformationDecisionPresentation(finder(), context);
    expect(informationDecisionModule.metadata.workflowVersion).toBe("information-decision-1.2.0");
    expect(informationDecisionModule.metadata.representationVersion).toBe("information-view-1.2.0");
    expect(informationDecisionModule.metadata.observationSchemaVersion).toBe(THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION);
    expect(informationDecisionModule.metadata.implementationStatus).toBe("conformance_ready");
    expect(presentation.workflowVersion).toBe(informationDecisionModule.metadata.workflowVersion);
    expect(presentation.representationVersion).toBe(informationDecisionModule.metadata.representationVersion);
    expect(presentation.observationSchemaVersion).toBe(informationDecisionModule.metadata.observationSchemaVersion);
  });
});
