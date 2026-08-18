"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import type {
  Presentation,
  SemanticAction,
  WorkflowId,
  WorkflowImplementationStatus,
} from "@/workflows/core/types";
import { WorkflowRenderer } from "./WorkflowRenderer";
import { TerminalActionBoundary } from "./TerminalActionBoundary";

interface StartResult {
  runId?: string;
  presentation?: Presentation;
  implementationStatus?: WorkflowImplementationStatus;
  invalidated?: boolean;
  ended?: boolean;
  next?: string;
  error?: string;
}

export function WorkflowShell({
  workflowId,
  title,
  ordinal,
}: {
  workflowId: WorkflowId;
  title: string;
  ordinal: number;
}) {
  const router = useRouter();
  const [runId, setRunId] = useState<string | null>(null);
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [receiptAccepted, setReceiptAccepted] = useState(false);
  const [error, setError] = useState("");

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
    })
      .then(async (response) => {
        const result = (await response.json()) as StartResult;
        if ((result.invalidated || result.ended) && result.next) {
          router.replace(result.next);
          return;
        }
        if (
          !response.ok ||
          result.invalidated ||
          result.ended ||
          !result.runId ||
          !result.presentation
        ) {
          throw new Error(
            result.error ??
              (result.invalidated
                ? "This partial run was technically invalidated after a session interruption."
                : "Workflow is unavailable."),
          );
        }
        setRunId(result.runId);
        setPresentation(result.presentation);
      })
      .catch((problem) =>
        setError(
          problem instanceof Error
            ? problem.message
            : "Workflow is unavailable.",
        ),
      );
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
          .filter(
            (action) =>
              action.existsInState && action.exposed && action.enabled,
          )
          .map((action) => action.id),
        viewport: { width: window.innerWidth, height: window.innerHeight },
        clientMonotonicTimestamp: performance.now(),
      }),
    })
      .then(async (response) => {
        const result = (await response.json()) as {
          accepted?: boolean;
          invalidated?: boolean;
          next?: string;
          error?: string;
        };
        if (result.invalidated && result.next) {
          router.replace(result.next);
          return;
        }
        if (!response.ok || !result.accepted)
          throw new Error(
            result.error ?? "The rendered presentation could not be verified.",
          );
        setReceiptAccepted(true);
      })
      .catch((problem) =>
        setError(
          problem instanceof Error
            ? problem.message
            : "The rendered presentation could not be verified.",
        ),
      );
  }, [presentation, router, runId, workflowId]);

  async function submitAction(
    action: Pick<
      SemanticAction,
      "id" | "target" | "before" | "after" | "payload"
    >,
  ) {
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
      try {
        response = await fetch(`/api/workflows/${workflowId}/action`, request);
      } catch {
        response = await fetch(`/api/workflows/${workflowId}/action`, request);
      }
      const result = (await response.json()) as {
        presentation?: Presentation;
        ended?: boolean;
        invalidated?: boolean;
        next?: string;
        error?: string;
      };
      if (result.invalidated && result.next) {
        router.replace(result.next);
        return;
      }
      if (!response.ok || !result.presentation)
        throw new Error(result.error ?? "Action was not accepted.");
      setPresentation(result.presentation);
      if (result.ended && result.next) router.push(result.next);
    } catch (problem) {
      setError(
        problem instanceof Error ? problem.message : "Action was not accepted.",
      );
    }
  }

  if (error) {
    return (
      <main className="page narrow">
        <Card className="panel">
          <AlertTriangle aria-hidden="true" />
          <h1>Workflow unavailable</h1>
          <p role="alert" className="fail">
            {error}
          </p>
          <p className="muted">
            Do not open the study in another tab. Contact the researcher if this
            message persists.
          </p>
        </Card>
      </main>
    );
  }

  if (!presentation)
    return (
      <main className="page narrow">
        <p>Preparing task…</p>
      </main>
    );

  return (
    <main className="participant-layout">
      <div className="participant-notice">Task {ordinal} of 3</div>
      <div className="workflow">
        <div className="workflow-heading">
          <span className="eyebrow">Study task</span>
          <h1>{title}</h1>
        </div>
        <div aria-busy={!receiptAccepted}>
          <TerminalActionBoundary
            presentation={presentation}
            onConfirmedAction={submitAction}
          >
            {(handleAction) => (
              <WorkflowRenderer
                presentation={presentation}
                onAction={handleAction}
                disabled={!receiptAccepted}
              />
            )}
          </TerminalActionBoundary>
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          {receiptAccepted
            ? "Task controls are ready."
            : "Preparing task controls."}
        </span>
      </div>
    </main>
  );
}
