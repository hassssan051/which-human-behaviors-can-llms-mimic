import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import type { Presentation, SemanticAction } from "@/workflows/core/types";
import type { SendAction, TroubleshootingModel } from "./types";

export function descriptor(presentation: Presentation, id: string, target?: string) {
  return presentation.actions.find(
    (action) =>
      action.id === id &&
      action.target === target &&
      action.existsInState &&
      action.exposed,
  );
}

export function ActionButton({
  presentation,
  onAction,
  id,
  target,
  children,
  variant = "outline",
  disabled = false,
  className,
  payload,
  requireConfirmation = false,
  confirmationMessage,
}: {
  presentation: Presentation;
  onAction: SendAction;
  id: string;
  target?: string;
  children: React.ReactNode;
  variant?:
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | "destructive"
    | "link";
  disabled?: boolean;
  className?: string;
  payload?: SemanticAction["payload"];
  requireConfirmation?: boolean;
  confirmationMessage?: React.ReactNode;
}) {
  const action = descriptor(presentation, id, target);
  if (!action) return null;

  if (requireConfirmation) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant={variant}
            className={className}
            disabled={disabled || !action.enabled}
          >
            {children}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
            <DialogDescription>
              {confirmationMessage ?? "Are you sure you want to proceed?"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                variant={variant === "destructive" ? "destructive" : "default"}
                onClick={(e) => {
                  e.stopPropagation();
                  onAction({
                    id,
                    ...(target ? { target } : {}),
                    ...(payload !== undefined ? { payload } : {}),
                  });
                }}
              >
                Confirm
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Button
      variant={variant}
      className={className}
      disabled={disabled || !action.enabled}
      onClick={() =>
        onAction({
          id,
          ...(target ? { target } : {}),
          ...(payload !== undefined ? { payload } : {}),
        })
      }
    >
      {children}
    </Button>
  );
}

export function GlobalActions({
  presentation,
  onAction,
  disabled,
}: {
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
}) {
  const model = presentation.viewModel as unknown as TroubleshootingModel;
  const isTerminalScreen = model.screen === "success" || model.screen === "shared_handouts";

  return (
    <div className="workflow-global-actions">
      <ActionButton
        presentation={presentation}
        onAction={onAction}
        id="T_FINISH"
        disabled={disabled}
        requireConfirmation={!isTerminalScreen}
        confirmationMessage="Are you sure you want to finish the workflow early? Any unconfirmed actions will be lost and this action cannot be undone."
      >
        Finish workflow
      </ActionButton>
      <ActionButton
        presentation={presentation}
        onAction={onAction}
        id="T_ABANDON"
        variant="destructive"
        disabled={disabled}
      >
        Cannot complete
      </ActionButton>
    </div>
  );
}
