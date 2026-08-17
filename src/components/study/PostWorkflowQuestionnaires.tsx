"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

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
  return <form onSubmit={submit} className="questionnaire"><input type="hidden" value={version} /><ol>{items.map((item, index) => <li key={item.id}><fieldset><legend>{item.prompt}</legend><div className="scale-options">{Array.from({ length: 9 }, (_, offset) => offset + 1).map((value) => <label key={value}><input required type="radio" name={`item-${index}`} value={value} checked={responses[index] === value} onChange={() => setResponses((current) => current.map((entry, itemIndex) => itemIndex === index ? value : entry))} /><span>{value}</span></label>)}</div></fieldset></li>)}</ol>{error && <p className="fail" role="alert">{error}</p>}<Button disabled={busy || responses.some((value) => value === 0)}>{busy ? "Saving…" : "Continue"}</Button></form>;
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
  return <Card className="panel"><form onSubmit={submit} className="questionnaire"><input type="hidden" value={version} />{items.map((item) => <div className="field" key={item.id}><Label htmlFor={`familiarity-${item.id}`}>{item.prompt}</Label><NativeSelect id={`familiarity-${item.id}`} required value={responses[item.id] ?? ""} onChange={(event) => setResponses((current) => ({ ...current, [item.id]: event.target.value }))}><NativeSelectOption value="">Select a response</NativeSelectOption>{item.options.map((option) => <NativeSelectOption key={option} value={option}>{option}</NativeSelectOption>)}</NativeSelect></div>)}{error && <p className="fail" role="alert">{error}</p>}<Button disabled={busy || Object.keys(responses).length !== items.length}>{busy ? "Saving…" : "Complete study"}</Button></form></Card>;
}
