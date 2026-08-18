"use client";

import type { WorkflowComponentProps } from "../types";
import { ActionButton } from "./ActionButton";

export function GlobalActions({
  presentation,
  onAction,
  disabled,
}: WorkflowComponentProps) {
  return (
    <>
      <div className="border-t border-gray-300 w-full "></div>
      <div className="workflow-global-actions ">
        <ActionButton
          presentation={presentation}
          onAction={onAction}
          id="C_FINISH"
          disabled={disabled}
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
