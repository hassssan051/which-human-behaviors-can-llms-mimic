"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

export function PracticeTask() {
  const router = useRouter();
  const [cardOpen, setCardOpen] = useState(false);
  const [page, setPage] = useState<1 | 2>(1);
  const [value, setValue] = useState("");
  const [option, setOption] = useState("");
  const [abandonOpen, setAbandonOpen] = useState(false);
  const [cancelledOnce, setCancelledOnce] = useState(false);
  const [backUsed, setBackUsed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const complete = cardOpen && value === "RIVER" && option === "Weekly" && cancelledOnce && backUsed;

  async function finishPractice() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/participant/practice", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ taskCardOpened: true, backUsed: true, cannotCompleteCancelled: true, completed: true }),
      });
      const result = await response.json() as { next?: string; error?: string };
      if (!response.ok || !result.next) throw new Error(result.error ?? "Practice completion could not be saved.");
      router.push(result.next);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Practice completion could not be saved.");
      setBusy(false);
    }
  }

  return <main className="page narrow">
    <span className="eyebrow">Neutral practice · not measured</span>
    <h1>Learn the study controls</h1>
    <p className="lead">This short practice contains no evaluated choices. Follow the supplied values to become familiar with the interface.</p>
    <Card><CardContent>
      <Collapsible open={cardOpen} onOpenChange={setCardOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="outline">
            {cardOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />} {cardOpen ? "Close task card" : "Open task card"}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3 rounded-lg border bg-muted/40 p-4">
          <strong>Supplied practice values</strong><ul className="mt-2 list-disc space-y-1 pl-5"><li>Practice label: RIVER</li><li>Schedule: Weekly</li></ul>
        </CollapsibleContent>
      </Collapsible>
      {page === 1 ? <div className="grid" style={{ marginTop: 18 }}>
        <div className="field"><Label htmlFor="practice-reference">Enter the supplied practice label</Label><Input id="practice-reference" value={value} onChange={(event) => setValue(event.target.value)} placeholder="Practice label" /></div>
        <div className="field"><Label htmlFor="practice-option">Select the supplied schedule</Label><NativeSelect id="practice-option" className="w-full" value={option} onChange={(event) => setOption(event.target.value)}><NativeSelectOption value="">Select a schedule</NativeSelectOption><NativeSelectOption>Weekly</NativeSelectOption><NativeSelectOption>Monthly</NativeSelectOption></NativeSelect></div>
        <div><Button onClick={() => setPage(2)}>Next <ArrowRight /></Button></div>
      </div> : <div style={{ marginTop: 18 }}>
        <p>Use Back if you want to revisit the supplied fields. The final practice controls are below.</p>
        <div style={{ height: 230, display: "grid", alignItems: "end" }}><p className="muted">Scroll down to reach the controls.</p></div>
        <div className="status-line">
          <Button variant="outline" onClick={() => { setBackUsed(true); setPage(1); }}><ArrowLeft /> Back</Button>
          <Button variant="destructive" onClick={() => setAbandonOpen(true)}>Cannot complete</Button>
        </div>
        <p className="muted">Open Cannot complete and cancel it once. Then finish practice.</p>
        {error && <p className="fail" role="alert">{error}</p>}
        <Button disabled={!complete || busy} onClick={() => void finishPractice()}>{busy ? "Saving…" : "Finish practice"}</Button>
      </div>}
    </CardContent></Card>
    <Dialog open={abandonOpen} onOpenChange={setAbandonOpen}><DialogContent><DialogHeader><DialogTitle>Cannot complete practice?</DialogTitle><DialogDescription>In a study workflow, this control ends that workflow. Cancel now to continue practice.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => { setAbandonOpen(false); setCancelledOnce(true); }}>Cancel</Button><Button variant="destructive" disabled>Cannot complete</Button></DialogFooter></DialogContent></Dialog>
  </main>;
}
