"use client";

import { LayoutGrid } from "lucide-react";
import { Card } from "@/components/ui/card";

export function WorkflowEndedScreen() {
  return (
    <Card className="panel">
      <LayoutGrid aria-hidden="true" />
      <p>This workflow has ended.</p>
    </Card>
  );
}
