import { File, FolderOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActionButton, GlobalActions } from "../action-utils";
import type { TroubleshootingScreenProps } from "../types";

export function MyFilesScreen({
  presentation,
  onAction,
  disabled,
  model,
}: TroubleshootingScreenProps) {
  return (
    <div className="workflow-stack">
      <Card className="panel">
        <CardHeader>
          <div className="workflow-card-heading">
            <div>
              <span className="eyebrow">My Files</span>
              <CardTitle>Files</CardTitle>
            </div>
            <FolderOpen aria-hidden="true" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="virtual-file-list">
            {(model.files ?? []).map((file) => (
              <article className="virtual-file-card" key={file.id}>
                <div className="virtual-file-icon">
                  <File aria-hidden="true" />
                </div>
                <div className="virtual-file-main">
                  <strong>{file.displayName}</strong>
                  <span>
                    {file.format} · {file.sizeMb.toFixed(1)} MB
                  </span>
                </div>
                <div className="virtual-file-actions">
                  <ActionButton
                    presentation={presentation}
                    onAction={onAction}
                    id="T_OPEN_DOCUMENT"
                    target={file.id}
                    disabled={disabled}
                  >
                    Open
                  </ActionButton>
                  <ActionButton
                    presentation={presentation}
                    onAction={onAction}
                    id="T_ADD_FILE"
                    target={file.id}
                    disabled={disabled}
                  >
                    Add to Shared Handouts
                  </ActionButton>
                </div>
              </article>
            ))}
          </div>
          <div className="workflow-primary-actions">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="T_RETURN_PROJECT_FILES"
              disabled={disabled}
            >
              Return to Project Files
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
