// @vitest-environment jsdom

import { createElement } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { COURSE_TASK_BRIEF } from "@/workflows/course-configuration/content";
import { courseConfigurationModule } from "@/workflows/course-configuration/module";
import type { RunContext } from "@/workflows/core/types";
import { CourseBriefScreen } from "./CourseBriefScreen";

afterEach(cleanup);

const normalizeWhitespace = (value: string) =>
  value.replace(/\s+/g, " ").trim();

describe("CourseBriefScreen", () => {
  it("renders participant task text semantically identical to COURSE_TASK_BRIEF", () => {
    const context: RunContext = {
      runId: "test:course-brief",
      workflowId: "course_configuration",
      phase: "test",
      conditionVariant: {},
      presentationId: "course-brief-presentation",
    };
    const state = courseConfigurationModule.createInitialState(context);
    const presentation = courseConfigurationModule.createPresentation(
      state,
      context,
    );

    render(
      createElement(CourseBriefScreen, {
        presentation,
        onAction: () => undefined,
        disabled: false,
      }),
    );

    const task = screen.getByLabelText("Course task brief");
    const renderedTaskText = Array.from(task.querySelectorAll("p"))
      .map((paragraph) => paragraph.textContent ?? "")
      .join(" ");

    expect(normalizeWhitespace(renderedTaskText)).toBe(
      normalizeWhitespace(COURSE_TASK_BRIEF),
    );
  });
});
