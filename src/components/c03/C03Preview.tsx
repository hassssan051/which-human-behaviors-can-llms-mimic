"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, RotateCcw, X } from "lucide-react";
import { actionIds } from "@/workflows/c03/actions";
import {
  ATTRIBUTE_LABELS,
  C03_TASK,
  PLANGUIDE_EXPLANATION,
  PLAN_ORDERS,
  PLANS,
  ROUTE_ORDERS,
  planValue,
} from "@/workflows/c03/data";
import { createC03InitialState } from "@/workflows/c03/module";
import { deriveC03Measures } from "@/workflows/c03/derive";
import { actionFor, startC03Runtime, type C03Runtime } from "@/workflows/c03/runtime";
import { ATTRIBUTE_IDS, type C03Condition, type PlanId, type PlanOrderVariant, type RoutePositionVariant } from "@/workflows/c03/types";
import type { Presentation } from "@/lib/workflow/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

const requirementItems = [
  "8 members",
  "At least 120 GB storage",
  "Guest sharing required",
  "At least 30 days version history",
  "Maximum 24 credits per month",
  "Choose the least expensive qualifying plan",
];

function newRuntime(condition: C03Condition) {
  return startC03Runtime(createC03InitialState(condition));
}

export function C03Preview() {
  return <C03Experience researcher />;
}

export function C03ParticipantDemo() {
  return <C03Experience researcher={false} />;
}

export function C03Collected() {
  const [runId, setRunId] = useState<string | null>(null);
  const [presentation, setPresentation] = useState<Presentation<C03Runtime["state"]> | null>(null);
  const [receiptAccepted, setReceiptAccepted] = useState(false);
  const [error, setError] = useState("");
  const [confirmAbandon, setConfirmAbandon] = useState(false);

  useEffect(() => {
    let tabNonce = sessionStorage.getItem("human-study-tab-nonce");
    if (!tabNonce) { tabNonce = crypto.randomUUID() + crypto.randomUUID(); sessionStorage.setItem("human-study-tab-nonce", tabNonce); }
    fetch("/api/workflows/c03/start", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tabNonce }) })
      .then(async (response) => {
        const result = await response.json() as { runId?: string; presentation?: Presentation<C03Runtime["state"]>; error?: string };
        if (!response.ok || !result.runId || !result.presentation) throw new Error(result.error ?? "Unable to start C03");
        setRunId(result.runId); setPresentation(result.presentation);
      }).catch((problem) => setError(problem instanceof Error ? problem.message : "Unable to start C03"));
  }, []);

  useEffect(() => {
    if (!runId || !presentation) return;
    const tabNonce = sessionStorage.getItem("human-study-tab-nonce")!;
    fetch("/api/workflows/c03/receipt", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
      runId, presentationId: presentation.id, tabNonce, representationVersion: presentation.representationVersion,
      visibleContentIds: presentation.visibleContentIds,
      availableActions: presentation.availableActions.map(({ id, targetId }) => ({ id, targetId })),
      displayOrder: presentation.displayOrder,
      viewport: { width: window.innerWidth, height: window.innerHeight }, clientTimestamp: new Date().toISOString(),
    }) }).then(async (response) => {
      if (!response.ok) { const result = await response.json() as { error?: string }; throw new Error(result.error ?? "Presentation was not accepted"); }
      setReceiptAccepted(true);
    }).catch((problem) => setError(problem instanceof Error ? problem.message : "Presentation receipt failed"));
  }, [runId, presentation]);

  async function act(id: string, targetId?: string) {
    if (!runId || !presentation || !receiptAccepted) return;
    setReceiptAccepted(false); setError("");
    const request = { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
      runId, presentationId: presentation.id, tabNonce: sessionStorage.getItem("human-study-tab-nonce"),
      idempotencyKey: crypto.randomUUID(), actionId: id, targetId, clientTimestamp: new Date().toISOString(),
    }) };
    let response: Response;
    try { response = await fetch("/api/workflows/c03/action", request); }
    catch { response = await fetch("/api/workflows/c03/action", request); }
    const result = await response.json() as { presentation?: Presentation<C03Runtime["state"]>; error?: string };
    if (!response.ok || !result.presentation) { setError(result.error ?? "Action was not accepted"); return; }
    setPresentation(result.presentation);
  }

  if (error) return <main className="page narrow"><Card className="panel"><h1>Workflow unavailable</h1><p role="alert" className="fail">{error}</p><p className="muted">Do not retry this workflow in another tab. Contact the researcher with your non-secret completion reference.</p></Card></main>;
  if (!presentation) return <main className="page narrow"><p>Preparing workflow…</p></main>;
  const runtime = { state: presentation.state, presentation, trace: [], presentationOrdinal: 0, exposedContentIds: [] } satisfies C03Runtime;
  return <main className="participant-layout"><div className="participant-notice">C03 of 6 · actions are recorded after presentation verification</div><div className="workflow"><div className="workflow-heading"><span className="eyebrow">Northstar Workspace</span><h1 style={{ fontSize: 34 }}>Choose a workspace plan</h1></div>{presentation.state.stateId !== "S0" && presentation.state.stateId !== "ST" && <StudyToolbar requirementsOpen={presentation.state.requirementsOpen} onRequirements={() => void act(actionIds.requirements)} onFinish={() => void act(actionIds.finish)} onAbandon={() => setConfirmAbandon(true)} disabled={!receiptAccepted} />}{presentation.state.requirementsOpen && <Requirements />}<fieldset className="workflow-fieldset" disabled={!receiptAccepted}><StateView runtime={runtime} act={(id, targetId) => void act(id, targetId)} /></fieldset></div><AbandonDialog open={confirmAbandon} onOpenChange={setConfirmAbandon} disabled={!receiptAccepted} onConfirm={() => void act(actionIds.abandon)} compact /></main>;
}

function C03Experience({ researcher }: { researcher: boolean }) {
  const [condition, setCondition] = useState<C03Condition>({ routePosition: "RP-A", planOrder: "PO-1" });
  const [runtime, setRuntime] = useState<C03Runtime>(() => newRuntime(condition));
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const [browserEligible, setBrowserEligible] = useState<boolean | null>(researcher ? true : null);

  useEffect(() => {
    if (researcher) return;
    const supportedBrowser = /Chrome|Edg\//.test(navigator.userAgent);
    queueMicrotask(() => setBrowserEligible(supportedBrowser && window.innerWidth >= 1280 && window.innerHeight >= 800));
  }, [researcher]);

  const reset = (next = condition) => {
    setCondition(next);
    setRuntime(newRuntime(next));
    setConfirmAbandon(false);
  };
  const act = (id: string, targetId?: string) => setRuntime((current) => actionFor(current, id, targetId));
  const updateCondition = (part: Partial<C03Condition>) => reset({ ...condition, ...part });

  if (browserEligible === null) return <main className="page narrow"><p>Checking browser requirements…</p></main>;
  if (!browserEligible) return <main className="page narrow"><Card className="panel"><h1>Desktop browser required</h1><p className="muted">Use a current Chrome or Edge window with a viewport of at least 1280 × 800, then reopen this page.</p></Card></main>;

  return (
    <main className={researcher ? "preview-layout" : "participant-layout"}>
      <div className="preview-main">
        {researcher && <div className="preview-controls" aria-label="Researcher preview controls">
          <div className="field"><Label htmlFor="route-position">Route position</Label>
            <NativeSelect id="route-position" value={condition.routePosition} onChange={(event) => updateCondition({ routePosition: event.target.value as RoutePositionVariant })}>
              <NativeSelectOption value="RP-A">RP-A · Compare left</NativeSelectOption>
              <NativeSelectOption value="RP-B">RP-B · PlanGuide left</NativeSelectOption>
            </NativeSelect>
          </div>
          <div className="field"><Label htmlFor="plan-order">Plan order</Label>
            <NativeSelect id="plan-order" value={condition.planOrder} onChange={(event) => updateCondition({ planOrder: event.target.value as PlanOrderVariant })}>
              <NativeSelectOption value="PO-1">PO-1</NativeSelectOption><NativeSelectOption value="PO-2">PO-2</NativeSelectOption><NativeSelectOption value="PO-3">PO-3</NativeSelectOption><NativeSelectOption value="PO-4">PO-4</NativeSelectOption>
            </NativeSelect>
          </div>
          <Button variant="outline" size="lg" onClick={() => reset()}><RotateCcw /> Reset trace</Button>
          <Badge variant="secondary">Researcher preview · not collected</Badge>
        </div>}
        {!researcher && <div className="participant-notice">Practice complete · C03 of 6 · demonstration data is not saved</div>}
        <div className="workflow">
          <div className="workflow-heading">
            <span className="eyebrow">Northstar Workspace</span>
            <h1 style={{ fontSize: 34 }}>Choose a workspace plan</h1>
          </div>
          {runtime.state.stateId !== "S0" && runtime.state.stateId !== "ST" && (
            <StudyToolbar
              requirementsOpen={runtime.state.requirementsOpen}
              onRequirements={() => act(actionIds.requirements)}
              onFinish={() => act(actionIds.finish)}
              onAbandon={() => setConfirmAbandon(true)}
            />
          )}
          {runtime.state.requirementsOpen && <Requirements />}
          <StateView runtime={runtime} act={act} />
        </div>
      </div>
      {researcher && <DebugOverlay runtime={runtime} />}
      <AbandonDialog open={confirmAbandon} onOpenChange={setConfirmAbandon} onConfirm={() => act(actionIds.abandon)} />
    </main>
  );
}

function StudyToolbar({ requirementsOpen, onRequirements, onFinish, onAbandon, disabled = false }: {
  requirementsOpen: boolean; onRequirements(): void; onFinish(): void; onAbandon(): void; disabled?: boolean;
}) {
  return (
    <nav className="study-toolbar" aria-label="Workflow controls">
      <Button variant="outline" disabled={disabled} onClick={onRequirements} aria-expanded={requirementsOpen}>
        {requirementsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        {requirementsOpen ? "Hide requirements" : "Show requirements"}
      </Button>
      <div className="toolbar-actions">
        <Button variant="destructive" disabled={disabled} onClick={onAbandon}>Cannot complete</Button>
        <Button disabled={disabled} onClick={onFinish}>Finish workflow</Button>
      </div>
    </nav>
  );
}

function AbandonDialog({ open, onOpenChange, onConfirm, disabled = false, compact = false }: {
  open: boolean; onOpenChange(open: boolean): void; onConfirm(): void; disabled?: boolean; compact?: boolean;
}) {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>End this workflow?</DialogTitle>
        <DialogDescription>{compact ? "Your progress up to this point will be retained." : "Choose this only if you cannot complete the workflow. Your progress up to this point will be retained."}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
        <Button variant="destructive" disabled={disabled} onClick={() => { onOpenChange(false); onConfirm(); }}>Cannot complete</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}

function Requirements() {
  return <aside className="requirements"><strong>Task requirements</strong><ul>{requirementItems.map((item) => <li key={item}>{item}</li>)}</ul></aside>;
}

function StateView({ runtime, act, disabled = false }: { runtime: C03Runtime; act(id: string, targetId?: string): void; disabled?: boolean }) {
  const { state } = runtime;
  const order = PLAN_ORDERS[state.condition.planOrder];
  switch (state.stateId) {
    case "S0":
      return <Card className="task-brief"><h2>Your task</h2><p>{C03_TASK}</p><Button size="lg" disabled={disabled} onClick={() => act(actionIds.begin)}>Begin <ArrowRight /></Button></Card>;
    case "S1":
      return <div aria-disabled={disabled} style={disabled ? { pointerEvents: "none", opacity: .72 } : undefined}><PlanHub state={state} order={order} act={act} /></div>;
    case "S2M":
      return <div aria-disabled={disabled} style={disabled ? { pointerEvents: "none", opacity: .72 } : undefined}><Compare state={state} order={order} act={act} /></div>;
    case "S2G":
      return <div aria-disabled={disabled} style={disabled ? { pointerEvents: "none", opacity: .72 } : undefined}><PlanGuide state={state} order={order} act={act} /></div>;
    case "S2D":
      return <div aria-disabled={disabled} style={disabled ? { pointerEvents: "none", opacity: .72 } : undefined}><PlanDetails opened={state.openedPlanId!} order={order} act={act} /></div>;
    case "S3":
      return <div aria-disabled={disabled} style={disabled ? { pointerEvents: "none", opacity: .72 } : undefined}><SelectionReview planId={state.provisionalPlanId!} act={act} /></div>;
    case "S4":
      return <Card className="review"><span className="eyebrow">Selection recorded</span><h2>{PLANS[state.confirmedPlanId!].name}</h2><p className="muted">Your selection has been recorded. Use the workflow controls when you are ready.</p></Card>;
    case "ST":
      return <Card className="ended"><Check size={32} color="#067647" /><h2>Workflow ended</h2><p className="muted">This researcher preview has ended. No correctness feedback is shown.</p></Card>;
  }
}

function PlanHub({ state, order, act }: { state: C03Runtime["state"]; order: PlanId[]; act(id: string, targetId?: string): void }) {
  const routes = ROUTE_ORDERS[state.condition.routePosition];
  return <>
    <Card className="panel">
      <h2>Explore plans</h2><p className="muted">Use either route, view individual details, or make a provisional choice directly.</p>
      <div className="route-grid">
        {routes.map((route) => <Button variant="outline" className="route-button" key={route} onClick={() => act(route === "compare" ? actionIds.compare : actionIds.planGuide)}>{route === "compare" ? "Compare plans" : "Open PlanGuide (new)"}</Button>)}
      </div>
      <Button variant="ghost" aria-expanded={state.explanationOpen} onClick={() => act(actionIds.explanation)}>
        {state.explanationOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />} How PlanGuide works
      </Button>
      {state.explanationOpen && <div className="guide-note">{PLANGUIDE_EXPLANATION}</div>}
    </Card>
    <div className="plan-grid" style={{ marginTop: 16 }}>
      {order.map((planId) => <article key={planId}><Card className="plan-card">
          <h3>{PLANS[planId].name}</h3>
          <div className="plan-price">{PLANS[planId].price} <span>credits / month</span></div>
          <div className="plan-actions">
            <Button variant="outline" onClick={() => act(actionIds.details(planId), planId)}>View details</Button>
            <Button onClick={() => act(actionIds.choose(planId), planId)}>Choose plan</Button>
          </div>
        </Card></article>)}
    </div>
  </>;
}

function Compare({ state, order, act }: { state: C03Runtime["state"]; order: PlanId[]; act(id: string, targetId?: string): void }) {
  return <Card className="panel comparison"><h2>Compare plans</h2><p className="muted">Open any attribute row. Multiple rows can remain open.</p><table><thead><tr><th>Attribute</th>{order.map((plan) => <th key={plan}>{PLANS[plan].name}</th>)}</tr></thead><tbody>
    {ATTRIBUTE_IDS.map((attribute) => {
      const open = state.comparisonRowsOpen.includes(attribute);
      return <tr key={attribute}><th><button className="row-toggle" aria-expanded={open} onClick={() => act(actionIds.row(attribute), attribute)}>{open ? <ChevronUp size={14} /> : <ChevronDown size={14} />} {ATTRIBUTE_LABELS[attribute]}</button></th>{order.map((plan) => <td key={plan}>{open ? planValue(plan, attribute) : "—"}</td>)}</tr>;
    })}
  </tbody><tfoot><tr><th>Choose</th>{order.map((plan) => <td key={plan}><Button onClick={() => act(actionIds.choose(plan), plan)}>Choose {PLANS[plan].name}</Button></td>)}</tr></tfoot></table><Button variant="outline" style={{ marginTop: 18 }} onClick={() => act(actionIds.returnHub)}><ArrowLeft /> Return to plans</Button></Card>;
}

function PlanGuide({ state, order, act }: { state: C03Runtime["state"]; order: PlanId[]; act(id: string, targetId?: string): void }) {
  const step = state.guideStep ?? 1;
  const attribute = ATTRIBUTE_IDS[step - 1];
  return <Card className="guide-step"><span className="step-meta">Step {step} of 5</span><h2>{ATTRIBUTE_LABELS[attribute]}</h2><p className="muted">PlanGuide shows one category at a time.</p><div className="value-grid">{order.map((plan) => <article className="value-card" key={plan}><h3>{PLANS[plan].name}</h3><p>{planValue(plan, attribute)}</p><Button onClick={() => act(actionIds.choose(plan), plan)}>Choose {PLANS[plan].name}</Button></article>)}</div><div className="status-line"><div className="toolbar-actions"><Button variant="outline" disabled={step === 1} onClick={() => act(actionIds.previous)}><ArrowLeft /> Previous</Button><Button variant="outline" disabled={step === 5} onClick={() => act(actionIds.next)}>Next <ArrowRight /></Button></div><Button variant="ghost" onClick={() => act(actionIds.returnHub)}>Return to plans</Button></div></Card>;
}

function PlanDetails({ opened, order, act }: { opened: PlanId; order: PlanId[]; act(id: string, targetId?: string): void }) {
  return <Card className="panel"><div className="details-tabs" role="tablist" aria-label="Plans">{order.map((plan) => <Button role="tab" aria-selected={plan === opened} variant={plan === opened ? "default" : "outline"} key={plan} disabled={plan === opened} onClick={() => act(actionIds.details(plan), plan)}>{PLANS[plan].name}</Button>)}</div><h2>{PLANS[opened].name} details</h2><dl className="details-list">{ATTRIBUTE_IDS.map((attribute) => <div className="detail-item" key={attribute}><dt>{ATTRIBUTE_LABELS[attribute]}</dt><dd>{planValue(opened, attribute)}</dd></div>)}</dl><div className="status-line"><Button variant="outline" onClick={() => act(actionIds.returnHub)}><ArrowLeft /> Return to plans</Button><Button onClick={() => act(actionIds.choose(opened), opened)}>Choose this plan</Button></div></Card>;
}

function SelectionReview({ planId, act }: { planId: PlanId; act(id: string): void }) {
  return <Card className="review"><span className="eyebrow">Review selection</span><h2>{PLANS[planId].name}</h2><dl className="details-list">{ATTRIBUTE_IDS.map((attribute) => <div className="detail-item" key={attribute}><dt>{ATTRIBUTE_LABELS[attribute]}</dt><dd>{planValue(planId, attribute)}</dd></div>)}</dl><div className="review-actions"><Button variant="outline" onClick={() => act(actionIds.change)}><X /> Change selection</Button><Button onClick={() => act(actionIds.confirm)}><Check /> Confirm selection</Button></div></Card>;
}

function DebugOverlay({ runtime }: { runtime: C03Runtime }) {
  const measures = useMemo(() => runtime.state.taskEnded ? deriveC03Measures(runtime.trace).map((item) => ({ id: item.id, value: item.value, status: item.status })) : [], [runtime]);
  const recent = runtime.trace.slice(-12);
  return <aside className="debug" aria-label="Researcher debug overlay"><h2>C03 semantic debug</h2><section><h3>Current state</h3><pre>{JSON.stringify(runtime.state, null, 2)}</pre></section><section><h3>Presentation</h3><pre>{runtime.presentation.id}{"\n"}{runtime.presentation.visibleContentIds.join("\n")}</pre></section><section><h3>Available actions</h3><ul className="debug-list">{runtime.presentation.availableActions.map((action) => <li key={`${action.id}:${action.targetId ?? ""}`}>{action.id}{action.targetId ? ` → ${action.targetId}` : ""}</li>)}</ul></section><section><h3>Recent semantic records</h3><ul className="debug-list">{recent.map((record) => <li key={record.sequence}>{record.sequence}. {record.type}</li>)}</ul></section>{runtime.state.taskEnded && <section><h3>Derived measures</h3><pre>{JSON.stringify(measures, null, 2)}</pre></section>}</aside>;
}
