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
      <Card className="panel overflow-hidden border border-slate-200 shadow-sm">
        <CardHeader className="bg-slate-50/60 pb-6 border-b border-slate-100">
          <div>
            <span className="text-indigo-600 font-bold tracking-wider text-xs uppercase">
              Workshop preparation
            </span>
            <CardTitle className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Project Boards Basics
            </CardTitle>
            <div className="mt-3 inline-flex items-center bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm text-sm font-medium text-slate-600">
              Thursday &middot; 14:00
            </div>
          </div>
        </CardHeader>
        <CardContent className="">
          <h3 className="mb-4 text-xl font-bold text-slate-900">Your task</h3>
          <div
            aria-label="Course task brief"
            className="text-lg text-slate-600 leading-relaxed space-y-4 max-w-3xl"
          >
            <p>
              Prepare for and enroll in{" "}
              <strong className="text-slate-900 font-semibold">
                Project Boards Basics
              </strong>{" "}
              on Thursday at{" "}
              <strong className="text-slate-900 font-semibold">14:00</strong>.
              Use the course site to make sure your{" "}
              <strong className="text-slate-900 font-semibold">
                Practice Board
              </strong>{" "}
              is ready for the workshop, then enroll.
            </p>
            <p className="bg-indigo-50/50 text-indigo-800 border border-indigo-100/60 px-4 py-3 rounded-lg text-base inline-block">
              <em>This is a simulation; no real enrollment will occur.</em>
            </p>
            <p>
              When you are satisfied that the task is complete, use{" "}
              <strong className="text-slate-900 font-semibold">
                Finish workflow
              </strong>
              .
            </p>
          </div>
          <div className="mt-10 pt-6 border-t border-slate-100 flex justify-end">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_BEGIN"
              variant="default"
              disabled={disabled}
              className="h-11 px-8 font-semibold text-base shadow-sm"
            >
              Begin
            </ActionButton>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
