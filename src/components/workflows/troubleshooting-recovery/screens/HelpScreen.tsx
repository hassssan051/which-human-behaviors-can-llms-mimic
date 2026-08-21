import { HelpCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActionButton, GlobalActions } from "../action-utils";
import type { TroubleshootingScreenProps } from "../types";

export function HelpScreen({
  presentation,
  onAction,
  disabled,
  model,
}: TroubleshootingScreenProps) {
  if (!model.help) return null;

  return (
    <div className="workflow-stack">
      <Card className="panel help-card">
        <CardHeader>
          <HelpCircle aria-hidden="true" />
          <CardTitle>{model.help.title}</CardTitle>
        </CardHeader>
        <CardContent>
          {model.help.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <div className="workflow-primary-actions">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="T_OPEN_DOCUMENT"
              target="handout_source"
              disabled={disabled}
            >
              Open source document
            </ActionButton>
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
              id="T_RETURN_ERROR"
              disabled={disabled}
            >
              Return to upload error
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
