"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
export interface FamiliarityItem { id: string; prompt: string; options: string[] }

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
