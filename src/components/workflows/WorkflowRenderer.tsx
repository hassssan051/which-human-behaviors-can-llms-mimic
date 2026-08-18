"use client";

import type { Presentation, SemanticAction } from "@/workflows/core/types";
import { CourseConfigurationRenderer } from "./CourseConfigurationRenderer";
import { InformationDecisionRenderer } from "./InformationDecisionRenderer";
import { TroubleshootingRecoveryRenderer } from "./TroubleshootingRecoveryRenderer";

type SendAction = (
  action: Pick<
    SemanticAction,
    "id" | "target" | "before" | "after" | "payload"
  >,
) => void;

export function WorkflowRenderer({
  presentation,
  onAction,
  disabled = false,
}: {
  presentation: Presentation;
  onAction: SendAction;
  disabled?: boolean;
}) {
  switch (presentation.workflowId) {
    case "course_configuration":
      return (
        <CourseConfigurationRenderer
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
      );
    case "information_decision":
      return (
        <InformationDecisionRenderer
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
      );
    case "troubleshooting_recovery":
      return (
        <TroubleshootingRecoveryRenderer
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
      );
  }
}
