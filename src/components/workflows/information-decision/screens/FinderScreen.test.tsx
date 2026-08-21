// @vitest-environment jsdom

import { createElement } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { RunContext } from "@/workflows/core/types";
import { informationDecisionModule } from "@/workflows/information-decision/module";
import type { InformationModel } from "../types";
import { FinderScreen } from "./FinderScreen";

afterEach(cleanup);

describe("FinderScreen", () => {
  it("renders the assigned rooms in a single numbered list without altering their order", () => {
    const context: RunContext = {
      runId: "test:information-finder",
      workflowId: "information_decision",
      phase: "test",
      conditionVariant: { roomOrderVariant: "R1" },
      presentationId: "information-finder-presentation",
    };
    const initialState = informationDecisionModule.createInitialState(context);
    const state = informationDecisionModule.transition({
      state: initialState,
      action: { id: "I_BEGIN", family: "navigate" },
      context,
    }).state;
    const presentation = informationDecisionModule.createPresentation(state, context);
    const model = presentation.viewModel as InformationModel;

    render(
      createElement(FinderScreen, {
        model,
        presentation,
        onAction: () => undefined,
        disabled: false,
      }),
    );

    const roomList = screen.getByRole("list", { name: "Rooms in assigned order" });
    const roomItems = within(roomList).getAllByRole("listitem");

    expect(roomItems).toHaveLength(model.rooms?.length ?? 0);
    expect(roomItems.map((item) => item.textContent)).toEqual(
      model.rooms?.map((room, index) => expect.stringContaining(`${index + 1}${room.name}`)),
    );
    expect(screen.getByRole("button", { name: "Meeting brief" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Shortlist \(0\)/ })).toBeTruthy();
  });
});
