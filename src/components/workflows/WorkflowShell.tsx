"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CloudOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BLOCKING_EXECUTION_PROTOCOL, LOCAL_FIRST_EXECUTION_PROTOCOL } from "@/lib/study/client-workflow-engine";
import { flushWorkflowQueue, scheduleWorkflowSync } from "@/lib/study/workflow-sync";
import { useWorkflowRunStore } from "@/stores/workflow-run-store";
import type { JsonValue, Presentation, SemanticAction, StudyPhase, WorkflowId, WorkflowImplementationStatus, WorkflowState } from "@/workflows/core/types";
import { TerminalActionBoundary } from "./TerminalActionBoundary";
import { WorkflowRenderer } from "./WorkflowRenderer";

type SubmittedAction = Pick<SemanticAction, "id" | "target" | "before" | "after" | "payload">;

interface StartResult {
  runId?: string;
  presentation?: Presentation;
  state?: JsonValue;
  phase?: StudyPhase;
  goalAchievedEver?: boolean;
  lastServerConfirmedIndex?: number;
  workflowVersion?: string;
  executionProtocolVersion?: string;
  implementationStatus?: WorkflowImplementationStatus;
  invalidated?: boolean;
  ended?: boolean;
  next?: string;
  error?: string;
}

function workflowState(value: JsonValue | undefined): WorkflowState {
  if (!value || Array.isArray(value) || typeof value !== "object" || typeof value.stateId !== "string") throw new Error("The server returned an invalid workflow state.");
  return value as WorkflowState;
}

function tabValues() {
  let tabNonce = sessionStorage.getItem("human-study-tab-nonce");
  if (!tabNonce) {
    tabNonce = `${crypto.randomUUID()}${crypto.randomUUID()}`;
    sessionStorage.setItem("human-study-tab-nonce", tabNonce);
  }
  let ownerTabId = sessionStorage.getItem("human-study-tab-owner");
  if (!ownerTabId) {
    ownerTabId = crypto.randomUUID();
    sessionStorage.setItem("human-study-tab-owner", ownerTabId);
  }
  return { tabNonce, ownerTabId };
}

export function WorkflowShell({ workflowId, title, ordinal }: { workflowId: WorkflowId; title: string; ordinal: number }) {
  const router = useRouter();
  const active = useWorkflowRunStore((state) => state.active);
  const syncStatus = useWorkflowRunStore((state) => state.syncStatus);
  const syncError = useWorkflowRunStore((state) => state.syncError);
  const initialize = useWorkflowRunStore((state) => state.initialize);
  const acceptLocalAction = useWorkflowRunStore((state) => state.acceptAction);
  const clearLocalRun = useWorkflowRunStore((state) => state.clear);
  const [mode, setMode] = useState<"loading" | "local" | "legacy">("loading");
  const [fatalError, setFatalError] = useState("");
  const [startupConnectionError, setStartupConnectionError] = useState("");
  const [startupAttempt, setStartupAttempt] = useState(0);
  const [savingTerminal, setSavingTerminal] = useState(false);
  const [legacyRunId, setLegacyRunId] = useState<string | null>(null);
  const [legacyPresentation, setLegacyPresentation] = useState<Presentation | null>(null);
  const [legacyReceiptAccepted, setLegacyReceiptAccepted] = useState(false);
  const pageInstanceId = useRef(crypto.randomUUID());
  const runtimeMode = mode;

  useEffect(() => {
    const { tabNonce, ownerTabId } = tabValues();
    let cancelled = false;
    async function start() {
      let response: Response;
      try {
        response = await fetch(`/api/workflows/${workflowId}/start`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ tabNonce }),
        });
      } catch {
        if (!cancelled) setStartupConnectionError("Reconnect to the study server before continuing. Your locally saved progress has been preserved.");
        return;
      }

      const result = await response.json().catch(() => null) as StartResult | null;
      if (cancelled) return;
      if (!result) {
        setFatalError("The server returned an invalid workflow response.");
        return;
      }
      if (result.invalidated || result.ended) {
        clearLocalRun();
        if (result.next) router.replace(result.next);
        else setFatalError(result.error ?? "This workflow is no longer available.");
        return;
      }
      if (!response.ok || !result.runId || !result.presentation) {
        setFatalError(result.error ?? "Workflow is unavailable.");
        return;
      }
      try {
        if (result.executionProtocolVersion === LOCAL_FIRST_EXECUTION_PROTOCOL) {
          if (!result.workflowVersion || !result.phase || result.lastServerConfirmedIndex === undefined) throw new Error("The local execution snapshot is incomplete.");
          initialize({
            runId: result.runId,
            workflowId,
            workflowVersion: result.workflowVersion,
            phase: result.phase,
            state: workflowState(result.state),
            presentation: result.presentation,
            goalAchievedEver: result.goalAchievedEver ?? false,
            lastServerConfirmedIndex: result.lastServerConfirmedIndex,
            ownerTabId,
            viewport: { width: window.innerWidth, height: window.innerHeight },
          });
          setMode("local");
          return;
        }
        if (result.executionProtocolVersion === BLOCKING_EXECUTION_PROTOCOL || !result.executionProtocolVersion) {
          setLegacyRunId(result.runId);
          setLegacyPresentation(result.presentation);
          setMode("legacy");
          return;
        }
        throw new Error("Unsupported workflow execution protocol.");
      } catch (problem) {
        setFatalError(problem instanceof Error ? problem.message : "Workflow is unavailable.");
      }
    }
    void start();
    return () => { cancelled = true; };
  }, [clearLocalRun, initialize, router, startupAttempt, workflowId]);

  useEffect(() => {
    if (runtimeMode !== "local" || !active || active.workflowId !== workflowId) return;
    const channel = new BroadcastChannel(`human-study-run-${active.runId}`);
    const instance = pageInstanceId.current;
    channel.onmessage = (event: MessageEvent<{ type: string; owner?: string; target?: string }>) => {
      if (event.data.type === "claim" && event.data.owner !== instance) channel.postMessage({ type: "occupied", target: event.data.owner });
      if (event.data.type === "occupied" && event.data.target === instance) setFatalError("This workflow is already open in another tab. Continue in the original tab.");
    };
    channel.postMessage({ type: "claim", owner: instance });
    return () => channel.close();
  }, [active, runtimeMode, workflowId]);

  useEffect(() => {
    if (runtimeMode !== "local" || !active?.pending.length || active.ended) return;
    const timer = window.setTimeout(() => scheduleWorkflowSync(tabValues().tabNonce), 3000);
    return () => window.clearTimeout(timer);
  }, [active?.ended, active?.pending.length, runtimeMode]);

  useEffect(() => {
    if (runtimeMode !== "local") return;
    const sync = () => scheduleWorkflowSync(tabValues().tabNonce);
    const visibility = () => { if (document.visibilityState === "hidden") sync(); };
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [runtimeMode]);

  useEffect(() => {
    if (runtimeMode !== "legacy" || !legacyRunId || !legacyPresentation) return;
    fetch(`/api/workflows/${workflowId}/presentation-receipt`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        runId: legacyRunId,
        presentationId: legacyPresentation.id,
        tabNonce: tabValues().tabNonce,
        renderedSemanticInformationIds: legacyPresentation.exposedInformationIds,
        renderedSemanticActionIds: legacyPresentation.actions.filter((action) => action.existsInState && action.exposed && action.enabled).map((action) => action.id),
        viewport: { width: window.innerWidth, height: window.innerHeight },
        clientMonotonicTimestamp: performance.now(),
      }),
    }).then(async (response) => {
      const result = (await response.json()) as { accepted?: boolean; error?: string };
      if (!response.ok || !result.accepted) throw new Error(result.error ?? "Presentation could not be verified.");
      setLegacyReceiptAccepted(true);
    }).catch((problem) => setFatalError(problem instanceof Error ? problem.message : "Presentation could not be verified."));
  }, [legacyPresentation, legacyRunId, runtimeMode, workflowId]);

  const retryTerminal = useCallback(async () => {
    setSavingTerminal(true);
    try {
      const result = await flushWorkflowQueue(tabValues().tabNonce);
      if (result?.ended && result.next) {
        clearLocalRun();
        router.push(result.next);
      }
    } catch {
      // The durable queue is deliberately retained for the next retry.
    } finally {
      setSavingTerminal(false);
    }
  }, [clearLocalRun, router]);

  function submitLocalAction(action: SubmittedAction) {
    if (useWorkflowRunStore.getState().syncStatus === "blocked") return;
    const monotonic = performance.timeOrigin + performance.now();
    const wallClock = Date.now();
    acceptLocalAction(action, { monotonic, wallClock });
    const updated = useWorkflowRunStore.getState().active;
    if (updated?.ended) {
      setSavingTerminal(true);
      void retryTerminal();
    } else if ((updated?.pending.length ?? 0) >= 3) scheduleWorkflowSync(tabValues().tabNonce);
  }

  async function submitLegacyAction(action: SubmittedAction) {
    if (!legacyRunId || !legacyPresentation || !legacyReceiptAccepted) return;
    setLegacyReceiptAccepted(false);
    try {
      const response = await fetch(`/api/workflows/${workflowId}/action`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          runId: legacyRunId,
          presentationId: legacyPresentation.id,
          tabNonce: tabValues().tabNonce,
          idempotencyKey: crypto.randomUUID(),
          actionId: action.id,
          target: action.target,
          before: action.before,
          after: action.after,
          payload: action.payload,
          clientMonotonicTimestamp: performance.now(),
        }),
      });
      const result = (await response.json()) as { presentation?: Presentation; ended?: boolean; next?: string; error?: string };
      if (!response.ok || !result.presentation) throw new Error(result.error ?? "Action was not accepted.");
      setLegacyPresentation(result.presentation);
      if (result.ended && result.next) router.push(result.next);
    } catch (problem) {
      setFatalError(problem instanceof Error ? problem.message : "Action was not accepted.");
    }
  }

  if (fatalError) return <WorkflowFailure message={fatalError} />;
  if (startupConnectionError) return <WorkflowConnectionRequired message={startupConnectionError} onRetry={() => {
    setStartupConnectionError("");
    setStartupAttempt((attempt) => attempt + 1);
  }} />;
  const presentation = runtimeMode === "local" && active?.workflowId === workflowId ? active.presentation : legacyPresentation;
  if (!presentation || runtimeMode === "loading") return <main className="page narrow"><p>Preparing task…</p></main>;

  if (runtimeMode === "local" && active?.ended) {
    return (
      <main className="page narrow">
        <Card className="panel">
          <h1>Saving progress…</h1>
          <p>Your task is complete. Keep this page open while the verified record is saved.</p>
          {syncStatus === "failed" || syncStatus === "offline" ? (
            <><p role="alert" className="fail">{syncError ?? "The connection is unavailable. Your progress remains saved on this device."}</p><Button onClick={() => void retryTerminal()} disabled={savingTerminal}>Retry saving</Button></>
          ) : null}
          {syncStatus === "blocked" ? <p role="alert" className="fail">{syncError ?? "The server rejected this workflow record. The task cannot continue."} Contact the researcher.</p> : null}
        </Card>
      </main>
    );
  }

  const controlsDisabled = runtimeMode === "legacy" ? !legacyReceiptAccepted : syncStatus === "blocked";
  const submit = runtimeMode === "local" ? submitLocalAction : submitLegacyAction;
  return (
    <main className="participant-layout">
      <div className="participant-notice">Task {ordinal} of 3</div>
      <div className="workflow">
        <div className="workflow-heading"><span className="eyebrow">Study task</span><h1>{title}</h1></div>
        {runtimeMode === "local" && (syncStatus === "offline" || syncStatus === "failed") ? <p className="muted" role="status"><CloudOff aria-hidden="true" /> Progress is saved on this device and will sync when the connection returns.</p> : null}
        {runtimeMode === "local" && syncStatus === "blocked" ? <p className="fail" role="alert"><AlertTriangle aria-hidden="true" /> {syncError ?? "The server rejected this workflow record."} The task has been frozen; contact the researcher.</p> : null}
        <div aria-busy={controlsDisabled}>
          <TerminalActionBoundary presentation={presentation} onConfirmedAction={submit}>
            {(handleAction) => <WorkflowRenderer presentation={presentation} onAction={handleAction} disabled={controlsDisabled} />}
          </TerminalActionBoundary>
        </div>
      </div>
    </main>
  );
}

function WorkflowFailure({ message }: { message: string }) {
  return <main className="page narrow"><Card className="panel"><AlertTriangle aria-hidden="true" /><h1>Workflow unavailable</h1><p role="alert" className="fail">{message}</p><p className="muted">Do not open the study in another tab. Contact the researcher if this message persists.</p></Card></main>;
}

function WorkflowConnectionRequired({ message, onRetry }: { message: string; onRetry(): void }) {
  return <main className="page narrow"><Card className="panel"><CloudOff aria-hidden="true" /><h1>Connection required</h1><p role="alert" className="fail">{message}</p><Button onClick={onRetry}>Retry connection</Button></Card></main>;
}
