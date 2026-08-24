"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function StudyEntry() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [eligible, setEligible] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setEligible(true));
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const edge = navigator.userAgent.match(/Edg\/(\d+(?:\.\d+)*)/);
      const chrome = navigator.userAgent.match(/Chrome\/(\d+(?:\.\d+)*)/);
      const response = await fetch("/api/participant/enter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code,
          browser: {
            family: edge ? "Edge" : chrome ? "Chrome" : "Other",
            version: edge?.[1] ?? chrome?.[1] ?? "unknown",
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            devicePixelRatio: window.devicePixelRatio,
          },
        }),
      });
      const result = (await response.json()) as {
        next?: string;
        error?: string;
      };
      if (!response.ok || !result.next)
        throw new Error(
          result.error === "external_survey_not_ready"
            ? "Your external survey has not yet been imported."
            : "That study code is not active.",
        );
      router.push(result.next);
    } catch (problem) {
      setError(
        problem instanceof Error
          ? problem.message
          : "Unable to enter the study.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (eligible === null)
    return (
      <main className="page narrow">
        <p>Checking browser requirements…</p>
      </main>
    );
  return (
    <main className="page narrow">
      <span className="eyebrow">Participant access</span>
      <h1>Enter the workflow study</h1>
      <p className="lead">
        Use the study code provided by the researcher. Your identity is not
        requested.
      </p>
      {!eligible ? (
        <Card className="panel">
          <h2>Desktop browser required</h2>
          <p className="muted">
            Use a current Chrome or Edge window with a viewport of at least 1280
            × 800.
          </p>
        </Card>
      ) : (
        <Card className="access-card">
          <CardHeader>
            <div className="access-icon">
              <ShieldCheck />
            </div>
            <CardTitle>Study access</CardTitle>
            <CardDescription>
              Your code is pseudonymous and only activates your assigned study
              sequence.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="access-form" onSubmit={submit}>
              <div className="field">
                <Label htmlFor="study-code">Pseudonymous study code</Label>
                <Input
                  id="study-code"
                  className="h-10 mt-2"
                  autoComplete="off"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Enter your study code"
                />
              </div>
              {error && (
                <p role="alert" className="fail">
                  {error}
                </p>
              )}
              <Button size="lg" disabled={busy || code.trim().length < 8}>
                {busy ? (
                  "Checking…"
                ) : (
                  <>
                    Continue <ArrowRight />
                  </>
                )}
              </Button>
              <p className="privacy-note">
                <ShieldCheck size={15} /> Do not enter your name or email
                address.
              </p>
            </form>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
