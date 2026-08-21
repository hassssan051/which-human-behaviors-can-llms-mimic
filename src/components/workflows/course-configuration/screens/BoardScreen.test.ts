// @vitest-environment jsdom

import { createElement } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CourseConfigurationRenderer } from "@/components/workflows/CourseConfigurationRenderer";
import { courseConfigurationModule } from "@/workflows/course-configuration/module";
import type {
  RunContext,
  SemanticAction,
} from "@/workflows/core/types";

afterEach(cleanup);

const context: RunContext = {
  runId: "test:course-tour-underlay",
  workflowId: "course_configuration",
  phase: "test",
  conditionVariant: {},
  presentationId: "course-tour-underlay-presentation",
};

const transition = (
  state: ReturnType<typeof courseConfigurationModule.createInitialState>,
  action: SemanticAction,
) => courseConfigurationModule.transition({ state, action, context }).state;

describe("Course Tour board underlay", () => {
  it("keeps represented board controls visible but disabled while Tour is open", () => {
    let state = courseConfigurationModule.createInitialState(context);
    state = transition(state, { id: "C_BEGIN", family: "navigate" });
    state = transition(state, { id: "C_OPEN_BOARD", family: "navigate" });
    state = transition(state, {
      id: "C_DISPLAY_OPEN",
      family: "open_information",
      target: "display",
    });
    state = transition(state, { id: "C_TOUR_START", family: "request_guidance" });
    const presentation = courseConfigurationModule.createPresentation(
      state,
      context,
    );

    render(
      createElement(CourseConfigurationRenderer, {
        presentation,
        onAction: () => undefined,
        disabled: false,
      }),
    );

    for (const label of [
      "View",
      "Group cards by",
      "Completed cards",
      "Due dates",
      "Card size",
      "Show labels",
      "Sort cards",
    ]) {
      expect((screen.getByRole("combobox", { name: label }) as HTMLSelectElement).disabled).toBe(
        true,
      );
    }

    for (const name of [
      "Return to workshop",
      "Display",
      "Take quick tour",
      "Check setup",
    ]) {
      expect((screen.getByRole("button", { name }) as HTMLButtonElement).disabled).toBe(
        true,
      );
    }

    expect(screen.getByRole("dialog", { name: "View" })).toBeTruthy();
    expect(
      screen.getByRole("combobox", { name: "View" }).closest(".ring-2"),
    ).not.toBeNull();
  });
});
