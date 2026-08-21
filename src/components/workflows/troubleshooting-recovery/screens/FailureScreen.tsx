import { TriangleAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActionButton, GlobalActions } from "../action-utils";
import type { TroubleshootingScreenProps } from "../types";

export function FailureScreen({
  presentation,
  onAction,
  disabled,
  model,
}: TroubleshootingScreenProps) {
  if (!model.failure) return null;

  return (
    <div className="workflow-stack">
      <Card className="panel failure-card">
        <CardHeader>
          <TriangleAlert aria-hidden="true" />
          <CardTitle>{model.failure.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="failure-file">
            <strong>{model.failure.filename}</strong>
            {model.failure.format && (
              <span>
                <b>File format:</b> {model.failure.format}
              </span>
            )}
            <span>
              <b>Shared Handouts accepts:</b> {model.failure.accepts}
            </span>
            <p>{model.failure.body}</p>
          </div>
          <div className="flex flex-row gap-3 mt-2">
            <ActionButton
              className="flex-1"
              presentation={presentation}
              onAction={onAction}
              id="T_OPEN_DOCUMENT"
              target={
                presentation.stateId === "T-S1"
                  ? "handout_source"
                  : ((presentation.stateParameters as Record<string, unknown>)
                      .currentFileId as string)
              }
              disabled={disabled}
            >
              Open{" "}
              {presentation.stateId === "T-S1"
                ? "document"
                : "selected document"}
            </ActionButton>
            <ActionButton
              className="flex-1"
              presentation={presentation}
              onAction={onAction}
              id="T_VIEW_HELP"
              disabled={disabled}
            >
              View upload help
            </ActionButton>
            <ActionButton
              className="flex-1"
              presentation={presentation}
              onAction={onAction}
              id="T_GO_MY_FILES"
              disabled={disabled}
            >
              Go to My Files
            </ActionButton>
          </div>
        </CardContent>
      </Card>
      <GlobalActions
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
    </div>
  );
}
