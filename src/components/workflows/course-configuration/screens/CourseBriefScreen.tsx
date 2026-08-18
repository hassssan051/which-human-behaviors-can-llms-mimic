"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkflowComponentProps } from "../types";
import { ActionButton } from "../components/ActionButton";

export function CourseBriefScreen({
  presentation,
  onAction,
  disabled,
}: WorkflowComponentProps) {
  return (
    <div className="workflow-stack">
      <Card className="panel">
        <CardHeader>
          {/* <BookOpen aria-hidden="true" className="mt-0.5 shrink-0" size={18} /> */}
          <div>
            <span className="eyebrow">Workshop preparation</span>
            <CardTitle className="mt-2 text-3xl font-bold tracking-tight">
              Project Boards Basics
            </CardTitle>
            <div className="muted mt-1 font-medium">
              Thursday &middot; 14:00
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <h3 className="mb-2 font-bold text-foreground">Your task</h3>
          <div className="lead task-copy mb-2 grid gap-3">
            <p>
              Prepare for and enroll in <strong>Project Boards Basics</strong>{" "}
              on Thursday at <strong>14:00</strong>. Use the course site to
              make sure your <strong>Practice Board</strong> is ready for the
              workshop, then enroll.
            </p>
            <p>
              <em>This is a simulation; no real enrollment will occur.</em>
            </p>
            <p>
              When you are satisfied that the task is complete, use{" "}
              <strong>Finish workflow</strong>.
            </p>
          </div>
          <div className="flex justify-end mt-4">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_BEGIN"
              variant="default"
              disabled={disabled}
            >
              Begin
            </ActionButton>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
