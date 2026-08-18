"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Presentation, SemanticAction, WorkflowId, WorkflowImplementationStatus } from "@/workflows/core/types";
import { WorkflowRenderer } from "./WorkflowRenderer";

interface StartResult {
  runId?: string;
  presentation?: Presentation;
  implementationStatus?: WorkflowImplementationStatus;
  invalidated?: boolean;
  ended?: boolean;
  next?: string;
  error?: string;
}

type PendingTerminal = {
  kind: "finish" | "abandon";
  action: Pick<SemanticAction, "id" | "target" | "before" | "after" | "payload">;
};

export function WorkflowShell({ workflowId, title, ordinal }: { workflowId: WorkflowId; title: string; ordinal: number }) {
  const router = useRouter();
  const [runId, setRunId] = useState<string | null>(null);
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [receiptAccepted, setReceiptAccepted] = useState(false);
  const [error, setError] = useState("");
  const [pendingTerminal, setPendingTerminal] = useState<PendingTerminal | null>(null);

  // Ref to return focus to the trigger button when dialog closes.
  const lastTerminalTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let tabNonce = sessionStorage.getItem("human-study-tab-nonce");
    if (!tabNonce) {
      tabNonce = `${crypto.randomUUID()}${crypto.randomUUID()}`;
      sessionStorage.setItem("human-study-tab-nonce", tabNonce);
    }
    fetch(`/api/workflows/${workflowId}/start`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tabNonce }),
    }).then(async (response) => {
      const result = await response.json() as StartResult;
      if ((result.invalidated || result.ended) && result.next) {
        router.replace(result.next);
        return;
      }
      if (!response.ok || result.invalidated || result.ended || !result.runId || !result.presentation) {
        throw new Error(result.error ?? (result.invalidated ? "This partial run was technically invalidated after a session interruption." : "Workflow is unavailable."));
      }
      setRunId(result.runId);
      setPresentation(result.presentation);
    }).catch((problem) => setError(problem instanceof Error ? problem.message : "Workflow is unavailable."));
  }, [router, workflowId]);

  useEffect(() => {
    if (!runId || !presentation) return;
    const tabNonce = sessionStorage.getItem("human-study-tab-nonce");
    fetch(`/api/workflows/${workflowId}/presentation-receipt`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        runId,
        presentationId: presentation.id,
        tabNonce,
        renderedSemanticInformationIds: presentation.exposedInformationIds,
        renderedSemanticActionIds: presentation.actions
          .filter((action) => action.existsInState && action.exposed && action.enabled)
          .map((action) => action.id),
        viewport: { width: window.innerWidth, height: window.innerHeight },
        clientMonotonicTimestamp: performance.now(),
      }),
    }).then(async (response) => {
      const result = await response.json() as { accepted?: boolean; invalidated?: boolean; next?: string; error?: string };
      if (result.invalidated && result.next) {
        router.replace(result.next);
        return;
      }
      if (!response.ok || !result.accepted) throw new Error(result.error ?? "The rendered presentation could not be verified.");
      setReceiptAccepted(true);
    }).catch((problem) => setError(problem instanceof Error ? problem.message : "The rendered presentation could not be verified."));
  }, [presentation, router, runId, workflowId]);

  async function submitAction(action: Pick<SemanticAction, "id" | "target" | "before" | "after" | "payload">) {
    if (!runId || !presentation || !receiptAccepted) return;
    setReceiptAccepted(false);
    setError("");
    const request = {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        runId,
        presentationId: presentation.id,
        tabNonce: sessionStorage.getItem("human-study-tab-nonce"),
        idempotencyKey: crypto.randomUUID(),
        actionId: action.id,
        target: action.target,
        before: action.before,
        after: action.after,
        payload: action.payload,
        clientMonotonicTimestamp: performance.now(),
      }),
    };
    try {
      let response: Response;
      try { response = await fetch(`/api/workflows/${workflowId}/action`, request); }
      catch { response = await fetch(`/api/workflows/${workflowId}/action`, request); }
      const result = await response.json() as { presentation?: Presentation; ended?: boolean; invalidated?: boolean; next?: string; error?: string };
      if (result.invalidated && result.next) {
        router.replace(result.next);
        return;
      }
      if (!response.ok || !result.presentation) throw new Error(result.error ?? "Action was not accepted.");
      setPresentation(result.presentation);
      if (result.ended && result.next) router.push(result.next);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Action was not accepted.");
    }
  }

  /**
   * Intercept handler passed to WorkflowRenderer.
   * If the action's family is "finish" or "abandon", open the confirmation
   * dialog instead of submitting directly. Only dialog confirmation fires
   * submitAction.
   */
  function handleAction(action: Pick<SemanticAction, "id" | "target" | "before" | "after" | "payload">) {
    const descriptor = presentation?.actions.find((a) => a.id === action.id && a.existsInState && a.exposed);
    if (descriptor?.family === "finish") {
      setPendingTerminal({ kind: "finish", action });
      return;
    }
    if (descriptor?.family === "abandon") {
      setPendingTerminal({ kind: "abandon", action });
      return;
    }
    void submitAction(action);
  }

  function cancelDialog() {
    setPendingTerminal(null);
    // Return focus to whichever button opened the dialog.
    requestAnimationFrame(() => {
      lastTerminalTriggerRef.current?.focus();
      lastTerminalTriggerRef.current = null;
    });
  }

  function confirmTerminal() {
    if (!pendingTerminal) return;
    const action = pendingTerminal.action;
    setPendingTerminal(null);
    void submitAction(action);
  }

  if (error) {
    return (
      <main className="page narrow">
        <Card className="panel">
          <AlertTriangle aria-hidden="true" />
          <h1>Workflow unavailable</h1>
          <p role="alert" className="fail">{error}</p>
          <p className="muted">Do not open the study in another tab. Contact the researcher if this message persists.</p>
        </Card>
      </main>
    );
  }

  if (!presentation) return <main className="page narrow"><p>Preparing task…</p></main>;

  const isFinish = pendingTerminal?.kind === "finish";
  const isAbandon = pendingTerminal?.kind === "abandon";

  return (
    <main className="participant-layout">
      <div className="participant-notice">Task {ordinal} of 3</div>
      <div className="workflow">
        <div className="workflow-heading">
          <span className="eyebrow">Study task</span>
          <h1>{title}</h1>
        </div>
        <div aria-busy={!receiptAccepted}>
          <WorkflowRenderer
            presentation={presentation}
            onAction={handleAction}
            disabled={!receiptAccepted}
          />
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          {receiptAccepted ? "Task controls are ready." : "Preparing task controls."}
        </span>
      </div>

      {/* Shared confirmation dialog — Finish workflow */}
      <Dialog open={isFinish} onOpenChange={(open) => { if (!open) cancelDialog(); }}>
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Finish this workflow?</DialogTitle>
            <DialogDescription>
              This will end the current workflow. You will not be able to return to it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            {/* autoFocus on Continue working reduces accidental irreversible termination */}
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
      <Dialog open={isAbandon} onOpenChange={(open) => { if (!open) cancelDialog(); }}>
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cannot complete this workflow?</DialogTitle>
            <DialogDescription>
              This will end the current workflow and record that you chose to stop without completing it. You will not be able to return to it.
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
    </main>
  );
}