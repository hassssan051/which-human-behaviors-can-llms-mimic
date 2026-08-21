import { CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActionButton } from "../action-utils";
import type { TroubleshootingScreenProps } from "../types";

export function SuccessScreen({
  presentation,
  onAction,
  disabled,
  model,
}: TroubleshootingScreenProps) {
  if (!model.success) return null;

  return (
    <div className="workflow-stack">
      <Card className="panel success-card">
        <CardHeader>
          <CheckCircle2 aria-hidden="true" />
          <CardTitle>{model.success.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="generated-file-summary">
            <strong>{model.success.filename}</strong>
            <span>{model.success.format}</span>
          </div>
          <p>{model.success.body}</p>
          <div className="workflow-primary-actions">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="T_VIEW_SHARED_HANDOUTS"
              disabled={disabled}
            >
              View Shared Handouts
            </ActionButton>
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="T_FINISH"
              // variant="default"
              payload={{ skipDialog: true }}
              disabled={disabled}
            >
              Finish workflow
            </ActionButton>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
