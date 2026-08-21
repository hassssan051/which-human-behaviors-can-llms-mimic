// @vitest-environment jsdom

import { createElement } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { RunContext } from "@/workflows/core/types";
import { informationDecisionModule } from "@/workflows/information-decision/module";
import type { InformationModel } from "../types";
import { ReviewScreen } from "./ReviewScreen";

afterEach(cleanup);

describe("ReviewScreen", () => {
  it("renders only one primary-change affordance", () => {
    const context: RunContext = {
      runId: "test:review-screen",
      workflowId: "information_decision",
      phase: "test",
      conditionVariant: { roomOrderVariant: "R1" },
      presentationId: "review-screen-presentation",
    };
    const initial = informationDecisionModule.createInitialState(context);
    const finder = informationDecisionModule.transition({
      state: initial,
      action: { id: "I_BEGIN", family: "navigate" },
      context,
    }).state;
    const reviewState = informationDecisionModule.transition({
      state: finder,
      action: {
        id: "I_SELECT_PRIMARY",
        family: "commit_provisional",
        target: "harbor",
      },
      context,
    }).state;
    const presentation = informationDecisionModule.createPresentation(
      reviewState,
      context,
    );
    const model = presentation.viewModel as InformationModel;

    render(
      createElement(ReviewScreen, {
        model,
        review: model.review!,
        presentation,
        onAction: () => undefined,
        disabled: false,
      }),
    );

    expect(screen.queryByRole("button", { name: "Back to rooms" })).toBeNull();
    expect(screen.getAllByRole("button", { name: "Change primary" })).toHaveLength(1);
  });
});
