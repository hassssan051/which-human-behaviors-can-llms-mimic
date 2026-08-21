"use client";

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
import { descriptor } from "../action-utils";
import type { SendAction } from "../types";

export function ActionButton({
  presentation,
  onAction,
  id,
  target,
  children,
  variant = "outline",
  disabled = false,
  className,
  ariaExpanded,
  ariaControls,
  renderWhenUnavailable = false,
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
  ariaExpanded?: boolean;
  ariaControls?: string;
  renderWhenUnavailable?: boolean;
  payload?: SemanticAction["payload"];
  requireConfirmation?: boolean;
  confirmationMessage?: React.ReactNode;
}) {
  const action = descriptor(presentation, id, target);
  if (!action && !renderWhenUnavailable) return null;

  if (requireConfirmation) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button
            type="button"
            className={className}
            variant={variant}
            disabled={disabled || !action?.enabled}
            aria-expanded={ariaExpanded}
            aria-controls={ariaControls}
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
      type="button"
      className={className}
      variant={variant}
      disabled={disabled || !action?.enabled}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      onClick={
        action
          ? (e) => {
              e.stopPropagation();
              onAction({
                id,
                ...(target ? { target } : {}),
                ...(payload !== undefined ? { payload } : {}),
              });
            }
          : undefined
      }
    >
      {children}
    </Button>
  );
}
