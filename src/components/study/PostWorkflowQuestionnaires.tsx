"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export interface SurveyItem { id: string; prompt: string }
export interface FamiliarityItem { id: string; prompt: string; options: string[] }

export function GenderMagSurveyForm({ items, version }: { items: SurveyItem[]; version: string }) {
  const router = useRouter();
  const [responses, setResponses] = useState<number[]>(Array(items.length).fill(0));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    const response = await fetch("/api/participant/survey", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ version, responses }),
    });
    const result = await response.json() as { next?: string; error?: string };
    if (!response.ok || !result.next) { setError(result.error ?? "Survey responses could not be saved."); setBusy(false); return; }
    router.push(result.next);
  }
  return <form onSubmit={submit} className="grid gap-6"><input type="hidden" value={version} /><ol className="grid gap-4 pl-6">{items.map((item, index) => <li key={item.id}><fieldset className="rounded-lg border bg-card p-4"><legend className="px-1 font-medium">{item.prompt}</legend><RadioGroup required value={responses[index] ? String(responses[index]) : ""} onValueChange={(next) => setResponses((current) => current.map((entry, itemIndex) => itemIndex === index ? Number(next) : entry))} className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-9">{Array.from({ length: 9 }, (_, offset) => offset + 1).map((value) => <Label key={value} className="flex min-h-12 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border bg-muted/30 font-normal"><RadioGroupItem value={String(value)} /><span>{value}</span></Label>)}</RadioGroup></fieldset></li>)}</ol>{error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}<Button disabled={busy || responses.some((value) => value === 0)}>{busy ? "Saving…" : "Continue"}</Button></form>;
}

export function FamiliarityForm({ items, version }: { items: FamiliarityItem[]; version: string }) {
  const router = useRouter();
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    const response = await fetch("/api/participant/familiarity", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ version, responses }),
    });
    const result = await response.json() as { next?: string; error?: string };
    if (!response.ok || !result.next) { setError(result.error ?? "Familiarity responses could not be saved."); setBusy(false); return; }
    router.push(result.next);
  }
  return <Card><form onSubmit={submit} className="grid gap-5 p-4"><input type="hidden" value={version} />{items.map((item) => <div className="grid gap-2" key={item.id}><Label htmlFor={`familiarity-${item.id}`}>{item.prompt}</Label><NativeSelect id={`familiarity-${item.id}`} required value={responses[item.id] ?? ""} onChange={(event) => setResponses((current) => ({ ...current, [item.id]: event.target.value }))}><NativeSelectOption value="">Select a response</NativeSelectOption>{item.options.map((option) => <NativeSelectOption key={option} value={option}>{option}</NativeSelectOption>)}</NativeSelect></div>)}{error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}<Button disabled={busy || Object.keys(responses).length !== items.length}>{busy ? "Saving…" : "Complete study"}</Button></form></Card>;
}
