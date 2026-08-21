import { FileText, FolderOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActionButton } from "../action-utils";
import type { TroubleshootingScreenProps } from "../types";

export function SharedHandoutsScreen({
  presentation,
  onAction,
  disabled,
  model,
}: TroubleshootingScreenProps) {
  if (!model.sharedHandouts) return null;

  return (
    <div className="workflow-stack">
      <Card className="panel success-card">
        <CardHeader>
          <FolderOpen aria-hidden="true" />
          <CardTitle>Shared Handouts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="virtual-file-card mb-4">
            <div className="virtual-file-icon">
              <FileText aria-hidden="true" />
            </div>
            <div className="virtual-file-main">
              <strong>{model.sharedHandouts.filename}</strong>
              <span>{model.sharedHandouts.format}</span>
              <span>{model.sharedHandouts.body}</span>
            </div>
          </div>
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
        </CardContent>
      </Card>
    </div>
  );
}
