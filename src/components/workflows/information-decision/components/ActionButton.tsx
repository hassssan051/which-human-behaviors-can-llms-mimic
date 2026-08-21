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
import type { Presentation } from "@/workflows/core/types";
import type { SendAction } from "../types";

export function descriptor(
  presentation: Presentation,
  id: string,
  target?: string,
) {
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
                  onAction({ id, ...(target ? { target } : {}) });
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
      onClick={(e) => {
        e.stopPropagation();
        onAction({ id, ...(target ? { target } : {}) });
      }}
    >
      {children}
    </Button>
  );
}
