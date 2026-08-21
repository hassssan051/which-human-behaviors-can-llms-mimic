import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Presentation, SemanticAction } from "@/workflows/core/types";

export type TerminalAction = Pick<
  SemanticAction,
  "id" | "target" | "before" | "after" | "payload"
>;

interface TerminalActionBoundaryProps {
  presentation: Presentation;
  onConfirmedAction: (action: TerminalAction) => void | Promise<void>;
  children: (handleAction: (action: TerminalAction) => void) => React.ReactNode;
}

type PendingTerminal = {
  kind: "finish" | "abandon";
  action: TerminalAction;
};

export function TerminalActionBoundary({
  presentation,
  onConfirmedAction,
  children,
}: TerminalActionBoundaryProps) {
  const [pendingTerminal, setPendingTerminal] =
    useState<PendingTerminal | null>(null);

  function handleAction(action: TerminalAction) {
    const descriptor = presentation.actions.find(
      (a) => a.id === action.id && a.existsInState && a.exposed && a.enabled,
    );

    if (descriptor?.family === "finish") {
      const skipDialog =
        action.payload &&
        typeof action.payload === "object" &&
        !Array.isArray(action.payload) &&
        (action.payload as Record<string, unknown>).skipDialog === true;

      if (!skipDialog) {
        setPendingTerminal({ kind: "finish", action });
        return;
      }
    }

    if (descriptor?.family === "abandon") {
      const skipDialog =
        action.payload &&
        typeof action.payload === "object" &&
        !Array.isArray(action.payload) &&
        (action.payload as Record<string, unknown>).skipDialog === true;

      if (!skipDialog) {
        setPendingTerminal({ kind: "abandon", action });
        return;
      }
    }

    void onConfirmedAction(action);
  }

  function cancelDialog() {
    setPendingTerminal(null);
  }

  function confirmTerminal() {
    if (!pendingTerminal) return;
    const action = pendingTerminal.action;
    setPendingTerminal(null);
    void onConfirmedAction(action);
  }

  const isFinish = pendingTerminal?.kind === "finish";
  const isAbandon = pendingTerminal?.kind === "abandon";

  return (
    <>
      {children(handleAction)}

      {/* Shared confirmation dialog — Finish workflow */}
      <Dialog
        open={isFinish}
        onOpenChange={(open) => {
          if (!open) cancelDialog();
        }}
      >
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Finish this workflow?</DialogTitle>
            <DialogDescription>
              This will end the current workflow and record that you chose to
              stop. Anything left incomplete can not be finished later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={cancelDialog} autoFocus>
              Continue working
            </Button>
            <Button variant="default" onClick={confirmTerminal}>
              Finish workflow
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Shared confirmation dialog — Cannot complete */}
      <Dialog
        open={isAbandon}
        onOpenChange={(open) => {
          if (!open) cancelDialog();
        }}
      >
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cannot complete this workflow?</DialogTitle>
            <DialogDescription>
              This will end the current workflow and record that you chose to
              stop without completing it. You will not be able to return to it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={cancelDialog} autoFocus>
              Continue working
            </Button>
            <Button variant="destructive" onClick={confirmTerminal}>
              Cannot complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
