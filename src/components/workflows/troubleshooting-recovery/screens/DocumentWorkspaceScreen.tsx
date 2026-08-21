import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ActionButton, GlobalActions, descriptor } from "../action-utils";
import { DocumentBody } from "../components/DocumentBody";
import { RenamePanel } from "../components/RenamePanel";
import type { TroubleshootingScreenProps } from "../types";
import { ArrowLeft, ChevronDown } from "lucide-react";

export function DocumentWorkspaceScreen({
  presentation,
  onAction,
  disabled,
  model,
}: TroubleshootingScreenProps) {
  if (!model.document) return null;

  return (
    <div className="workflow-stack">
      <div className="document-layout">
        <div className="flex flex-col border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <div className="flex items-center gap-1 px-3 py-2 bg-slate-50 border-b border-slate-200 text-sm">
            <Button
              variant="ghost"
              disabled={
                disabled ||
                model.screen !== "document"
              }
              className="h-8 px-3 text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 font-medium rounded-md"
              onClick={() => {
                if (model.screen === "document")
                  onAction({ id: "T_GO_MY_FILES" });
              }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              My Files
            </Button>

            <DropdownMenu
              open={model.screen === "file_menu"}
              onOpenChange={(isOpen) => {
                if (isOpen && model.screen !== "file_menu") {
                  onAction({ id: "T_FILE_MENU" });
                } else if (!isOpen && model.screen === "file_menu") {
                  onAction({ id: "T_CLOSE_FILE_MENU" });
                }
              }}
            >
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  disabled={
                    disabled ||
                    (model.screen !== "document" &&
                      model.screen !== "file_menu")
                  }
                  className="h-8 px-3 text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 font-medium rounded-md"
                >
                  File
                  <ChevronDown className="w-4 h-4 ml-1.5 text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {[
                  {
                    id: "T_MAKE_COPY",
                    label: "Make a copy",
                    target: model.document!.id,
                  },
                  {
                    id: "T_RENAME",
                    label: "Rename",
                    target: model.document!.id,
                  },
                  {
                    id: "T_DOCUMENT_DETAILS",
                    label: "Document details",
                    target: model.document!.id,
                  },
                  {
                    id: "T_EXPORT_OPEN",
                    label: "Export",
                    target: model.document!.id,
                  },
                  { id: "T_CLOSE_FILE_MENU", label: "Close menu" },
                ].map((item) => {
                  const action = descriptor(presentation, item.id, item.target);
                  if (!action && model.screen === "file_menu") return null;
                  return (
                    <DropdownMenuItem
                      key={item.id}
                      disabled={
                        disabled ||
                        (!action?.enabled && model.screen === "file_menu")
                      }
                      onSelect={(e) => {
                        e.preventDefault();
                        onAction({
                          id: item.id,
                          ...(item.target ? { target: item.target } : {}),
                        });
                      }}
                    >
                      {item.label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <DocumentBody document={model.document} />
        </div>

        {model.screen === "details" && model.details && (
          <Dialog
            open={true}
            onOpenChange={(open) => {
              if (!open) onAction({ id: "T_CLOSE_DETAILS" });
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Document details</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <dl className="review-list">
                  <div>
                    <dt>Name</dt>
                    <dd>{model.details.name}</dd>
                  </div>
                  <div>
                    <dt>Format</dt>
                    <dd>{model.details.format}</dd>
                  </div>
                  <div>
                    <dt>Size</dt>
                    <dd>{model.details.size}</dd>
                  </div>
                  <div>
                    <dt>Location</dt>
                    <dd>{model.details.location}</dd>
                  </div>
                </dl>
                <div className="flex justify-end pt-2">
                  <ActionButton
                    presentation={presentation}
                    onAction={onAction}
                    id="T_CLOSE_DETAILS"
                    variant="default"
                    disabled={disabled}
                  >
                    Close
                  </ActionButton>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
        {model.screen === "rename" && (
          <RenamePanel
            key={presentation.id}
            presentation={presentation}
            model={model}
            onAction={onAction}
            disabled={disabled}
          />
        )}
        {model.screen === "export" && model.exportDialog && (
          <Dialog
            open={true}
            onOpenChange={(open) => {
              if (!open) onAction({ id: "T_EXPORT_CANCEL" });
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Export document</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <p className="text-slate-600">Create a new file in My Files.</p>
                <fieldset className="export-options" disabled={disabled}>
                  <legend className="font-medium text-sm text-slate-900 mb-2">
                    Format
                  </legend>
                  <RadioGroup
                    value={
                      model.exportDialog.selected === "none"
                        ? ""
                        : model.exportDialog.selected
                    }
                    onValueChange={(value) =>
                      onAction({ id: "T_EXPORT_SELECT", target: value })
                    }
                  >
                    {model.exportDialog.options.map((option) => {
                      const action = descriptor(
                        presentation,
                        "T_EXPORT_SELECT",
                        option.id,
                      );
                      return (
                        <label
                          key={option.id}
                          className="flex items-center space-x-2"
                        >
                          <RadioGroupItem
                            value={option.id}
                            disabled={disabled || !action?.enabled}
                          />
                          <span>{option.label}</span>
                        </label>
                      );
                    })}
                  </RadioGroup>
                </fieldset>
                <div className="flex justify-end gap-2 pt-2">
                  <ActionButton
                    presentation={presentation}
                    onAction={onAction}
                    id="T_EXPORT_CANCEL"
                    disabled={disabled}
                  >
                    Cancel
                  </ActionButton>
                  <ActionButton
                    presentation={presentation}
                    onAction={onAction}
                    id="T_EXPORT_COMMIT"
                    variant="default"
                    disabled={disabled}
                  >
                    Export
                  </ActionButton>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
      <GlobalActions
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
    </div>
  );
}
