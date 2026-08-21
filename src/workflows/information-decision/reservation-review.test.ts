import { describe, expect, it } from "vitest";
import type { RunContext, SemanticAction } from "../core/types";
import { getInformationDecisionActions } from "./actions";
import { informationDecisionModule } from "./module";
import type { InformationDecisionState } from "./state";

const context: RunContext = {
  runId: "test:reservation-review",
  workflowId: "information_decision",
  phase: "test",
  conditionVariant: { roomOrderVariant: "R1" },
  presentationId: "p1",
};

function apply(state: InformationDecisionState, action: SemanticAction) {
  return informationDecisionModule.transition({ state, action, context });
}

function finder() {
  return apply(informationDecisionModule.createInitialState(context), {
    id: "I_BEGIN",
    family: "navigate",
  }).state;
}

describe("Information Reservation Review conformance", () => {
  it("exposes one navigational Change primary semantic action", () => {
    const review = apply(finder(), {
      id: "I_SELECT_PRIMARY",
      family: "commit_provisional",
      target: "juniper",
    }).state;
    const changes = getInformationDecisionActions(review).filter(
      (action) => action.id === "I_CHANGE_PRIMARY",
    );

    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({
      family: "navigate",
      label: "Change primary",
    });
  });

  it("normalizes selection mode on every entry and return to I-S4", () => {
    const primaryReview = apply(
      { ...finder(), selectionMode: "primary" },
      {
        id: "I_SELECT_PRIMARY",
        family: "commit_provisional",
        target: "juniper",
      },
    ).state;
    expect(primaryReview.selectionMode).toBe("primary");

    const backupSearch = apply(primaryReview, {
      id: "I_ADD_BACKUP_MODE",
      family: "navigate",
    }).state;
    expect(backupSearch.selectionMode).toBe("backup");

    const backupReview = apply(backupSearch, {
      id: "I_SELECT_BACKUP",
      family: "commit_provisional",
      target: "willow",
    }).state;
    expect(backupReview.selectionMode).toBe("primary");

    const changeSearch = apply(backupReview, {
      id: "I_CHANGE_BACKUP_MODE",
      family: "navigate",
    }).state;
    const returned = apply(changeSearch, {
      id: "I_RETURN_REVIEW",
      family: "navigate",
    }).state;
    expect(returned.stateId).toBe("I-S4");
    expect(returned.selectionMode).toBe("primary");
  });

  it("uses distinct event IDs for confirmation and goal achievement", () => {
    const review = apply(finder(), {
      id: "I_SELECT_PRIMARY",
      family: "commit_provisional",
      target: "juniper",
    }).state;
    const confirmation = apply(review, {
      id: "I_CONFIRM_RESERVATION",
      family: "commit_final",
    });

    expect(confirmation.systemEvents).toEqual([
      {
        id: "information.reservation_confirmed",
        family: "commitment_recorded",
        payload: { primaryRoom: "juniper", backupRoom: null },
      },
      {
        id: "core.goal_achieved",
        family: "goal_achieved",
        payload: { primaryRoom: "juniper" },
      },
    ]);
  });
});
