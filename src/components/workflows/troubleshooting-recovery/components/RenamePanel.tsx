import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ActionButton, descriptor } from "../action-utils";
import type { TroubleshootingScreenProps } from "../types";

export function RenamePanel({
  presentation,
  model,
  onAction,
  disabled,
}: TroubleshootingScreenProps) {
  const current = model.rename?.currentName ?? "";
  const [name, setName] = useState(current);
  if (!model.rename) return null;
  const save = descriptor(presentation, "T_RENAME_SAVE", model.rename.fileId);

  return (
    <Dialog open={true} onOpenChange={(open) => { if (!open) onAction({ id: "T_RENAME_CANCEL" }) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <label className="workflow-control-field">
            <span>Filename</span>
            <Input
              value={name}
              disabled={disabled}
              onChange={(event) => setName(event.currentTarget.value)}
            />
          </label>
          <div className="workflow-primary-actions flex justify-end gap-2 pt-2">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="T_RENAME_CANCEL"
              disabled={disabled}
            >
              Cancel
            </ActionButton>
            <Button
              variant="default"
              disabled={disabled || !save?.enabled || name.trim().length === 0}
              onClick={() =>
                onAction({
                  id: "T_RENAME_SAVE",
                  target: model.rename!.fileId,
                  payload: { name: name.trim() },
                })
              }
            >
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
