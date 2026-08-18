"use client";

import type { Presentation } from "@/workflows/core/types";
import type { CourseModel, SendAction } from "./course-configuration/types";
import { CourseBriefScreen } from "./course-configuration/screens/CourseBriefScreen";
import { WorkshopScreen } from "./course-configuration/screens/WorkshopScreen";
import { BoardScreen } from "./course-configuration/screens/BoardScreen";
import { TourScreen } from "./course-configuration/screens/TourScreen";
import { EnrollmentReviewScreen } from "./course-configuration/screens/EnrollmentReviewScreen";
import { EnrollmentConfirmedScreen } from "./course-configuration/screens/EnrollmentConfirmedScreen";
import { WorkflowEndedScreen } from "./course-configuration/screens/WorkflowEndedScreen";

export function CourseConfigurationRenderer({
  presentation,
  onAction,
  disabled,
}: {
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
}) {
  const model = presentation.viewModel as unknown as CourseModel;
  const state = presentation.stateParameters as Record<string, unknown>;
  const visualCardSize =
    typeof state.cardSize === "string" ? state.cardSize : "Medium";

  switch (model.screen) {
    case "brief":
      return (
        <CourseBriefScreen
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
      );

    case "workshop":
      return model.workshop ? (
        <WorkshopScreen
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
          workshop={model.workshop}
          feedback={model.feedback}
        />
      ) : (
        <WorkflowEndedScreen />
      );

    case "board":
      return model.board ? (
        <BoardScreen
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
          board={model.board}
          feedback={model.feedback}
          visualCardSize={visualCardSize}
        />
      ) : (
        <WorkflowEndedScreen />
      );

    case "tour":
      return model.board ? (
        <TourScreen
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
          board={model.board}
          tour={model.tour}
          visualCardSize={visualCardSize}
        />
      ) : (
        <WorkflowEndedScreen />
      );

    case "review":
      return model.review ? (
        <EnrollmentReviewScreen
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
          review={model.review}
        />
      ) : (
        <WorkflowEndedScreen />
      );

    case "confirmed":
      return model.confirmed ? (
        <EnrollmentConfirmedScreen
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
          confirmed={model.confirmed}
        />
      ) : (
        <WorkflowEndedScreen />
      );

    default:
      return <WorkflowEndedScreen />;
  }
}
