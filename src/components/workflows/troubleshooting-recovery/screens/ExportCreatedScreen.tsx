import { Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActionButton, GlobalActions } from "../action-utils";
import type { TroubleshootingScreenProps } from "../types";

export function ExportCreatedScreen({
  presentation,
  onAction,
  disabled,
  model,
}: TroubleshootingScreenProps) {
  if (!model.exportCreated) return null;

  return (
    <div className="workflow-stack">
      <Card className="panel">
        <CardHeader>
          <Info aria-hidden="true" />
          <CardTitle>{model.exportCreated.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="generated-file-summary">
            <strong>{model.exportCreated.filename}</strong>
            <span>{model.exportCreated.format}</span>
          </div>
          <div className="workflow-primary-actions">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="T_GO_MY_FILES"
              disabled={disabled}
            >
              Go to My Files
            </ActionButton>
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="T_BACK_DOCUMENT"
              disabled={disabled}
            >
              Back to document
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
