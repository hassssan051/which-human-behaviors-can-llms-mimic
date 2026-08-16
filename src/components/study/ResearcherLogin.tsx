"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ResearcherLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError("");
    const response = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
    if (!response.ok) { setError("Sign-in failed or this account is not allowlisted."); return; }
    router.push("/admin"); router.refresh();
  }
  return <Card className="access-card"><CardContent><form className="access-form" onSubmit={submit}><div className="field"><Label htmlFor="researcher-email">Researcher email</Label><Input id="researcher-email" className="h-10" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} /></div><div className="field"><Label htmlFor="researcher-password">Password</Label><Input id="researcher-password" className="h-10" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></div>{error && <p role="alert" className="fail">{error}</p>}<Button size="lg">Sign in</Button></form></CardContent></Card>;
}
