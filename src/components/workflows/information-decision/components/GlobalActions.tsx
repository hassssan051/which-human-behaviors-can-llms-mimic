"use client";

import type { WorkflowComponentProps } from "../types";
import { ActionButton } from "./ActionButton";

export function GlobalActions({ presentation, onAction, disabled }: WorkflowComponentProps) {
  return (
    <div className="workflow-global-actions">
      <ActionButton
        presentation={presentation}
        onAction={onAction}
        id="I_FINISH"
        disabled={disabled}
        requireConfirmation
        confirmationMessage="Are you sure you want to finish the workflow early? Any unconfirmed reservation will be lost and this action cannot be undone."
      >
        Finish workflow
      </ActionButton>
      <ActionButton
        presentation={presentation}
        onAction={onAction}
        id="I_ABANDON"
        variant="destructive"
        disabled={disabled}
      >
        Cannot complete
      </ActionButton>
    </div>
  );
}
