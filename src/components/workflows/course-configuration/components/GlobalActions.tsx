"use client";

import type { WorkflowComponentProps, CourseModel } from "../types";
import { ActionButton } from "./ActionButton";

export function GlobalActions({
  presentation,
  onAction,
  disabled,
}: WorkflowComponentProps) {
  const model = presentation.viewModel as CourseModel;
  const isTerminalScreen = model.screen === "confirmed";

  return (
    <>
      <div className="border-t border-gray-300 w-full "></div>
      <div className="workflow-global-actions ">
        <ActionButton
          presentation={presentation}
          onAction={onAction}
          id="C_FINISH"
          disabled={disabled}
          requireConfirmation={!isTerminalScreen}
          confirmationMessage="Are you sure you want to finish the workflow early? Any unconfirmed actions will be lost and this action cannot be undone."
          payload={{ skipDialog: true }}
        >
          Finish workflow
        </ActionButton>
        <ActionButton
          presentation={presentation}
          onAction={onAction}
          id="C_ABANDON"
          variant="destructive"
          disabled={disabled}
        >
          Cannot complete
        </ActionButton>
      </div>
      {/* <div className="border-t border-gray-300 w-full"></div> */}
    </>
  );
}
