"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

export function PracticeTask({ nextHref = "/study/demo/c03" }: { nextHref?: string }) {
  const [cardOpen, setCardOpen] = useState(false);
  const [page, setPage] = useState<1 | 2>(1);
  const [value, setValue] = useState("");
  const [option, setOption] = useState("");
  const [abandonOpen, setAbandonOpen] = useState(false);
  const [cancelledOnce, setCancelledOnce] = useState(false);
  const complete = cardOpen && value === "CEDAR-8" && option === "Standard" && cancelledOnce;

  return <main className="page narrow">
    <span className="eyebrow">Neutral practice · not measured</span>
    <h1>Learn the study controls</h1>
    <p className="lead">This short practice contains no evaluated choices. Follow the supplied values to become familiar with the interface.</p>
    <Card><CardContent>
      <Button variant="outline" aria-expanded={cardOpen} onClick={() => setCardOpen((open) => !open)}>
        {cardOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />} {cardOpen ? "Close task card" : "Open task card"}
      </Button>
      {cardOpen && <div className="requirements"><strong>Supplied practice values</strong><ul><li>Reference: CEDAR-8</li><li>Option: Standard</li></ul></div>}
      {page === 1 ? <div className="grid" style={{ marginTop: 18 }}>
        <div className="field"><Label htmlFor="practice-reference">Enter the supplied reference</Label><Input id="practice-reference" value={value} onChange={(event) => setValue(event.target.value)} placeholder="Reference" /></div>
        <div className="field"><Label htmlFor="practice-option">Select the supplied option</Label><NativeSelect id="practice-option" className="w-full" value={option} onChange={(event) => setOption(event.target.value)}><NativeSelectOption value="">Select an option</NativeSelectOption><NativeSelectOption>Standard</NativeSelectOption><NativeSelectOption>Alternate</NativeSelectOption></NativeSelect></div>
        <div><Button onClick={() => setPage(2)}>Next <ArrowRight /></Button></div>
      </div> : <div style={{ marginTop: 18 }}>
        <p>Use Back if you want to revisit the supplied fields. The final practice controls are below.</p>
        <div style={{ height: 230, display: "grid", alignItems: "end" }}><p className="muted">Scroll down to reach the controls.</p></div>
        <div className="status-line">
          <Button variant="outline" onClick={() => setPage(1)}><ArrowLeft /> Back</Button>
          <Button variant="destructive" onClick={() => setAbandonOpen(true)}>Cannot complete</Button>
        </div>
        <p className="muted">Open Cannot complete and cancel it once. Then finish practice.</p>
        {complete ? <Button asChild><Link href={nextHref}>Finish practice</Link></Button> : <Button disabled>Finish practice</Button>}
      </div>}
    </CardContent></Card>
    <Dialog open={abandonOpen} onOpenChange={setAbandonOpen}><DialogContent><DialogHeader><DialogTitle>Cannot complete practice?</DialogTitle><DialogDescription>In a study workflow, this control ends that workflow. Cancel now to continue practice.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => { setAbandonOpen(false); setCancelledOnce(true); }}>Cancel</Button><Button variant="destructive" disabled>Cannot complete</Button></DialogFooter></DialogContent></Dialog>
  </main>;
}
