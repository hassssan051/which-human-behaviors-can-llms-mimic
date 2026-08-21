"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { InformationModel, WorkflowComponentProps } from "../types";
import { ActionButton } from "../components/ActionButton";

type Props = WorkflowComponentProps & { model: InformationModel };

export function BriefScreen({
  model,
  presentation,
  onAction,
  disabled,
}: Props) {
  return (
    <div className="workflow-stack">
      <Card className="panel overflow-hidden border border-slate-200 shadow-sm">
        <CardHeader className="bg-slate-50/60 pb-6 border-b border-slate-100">
          <div>
            <span className="text-indigo-600 font-bold tracking-wider text-xs uppercase">
              Meeting room reservation
            </span>
            <CardTitle className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Find a room
            </CardTitle>
            <div className="mt-3 inline-flex items-center bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm text-sm font-medium text-slate-600">
              Thursday &middot; 14:00–16:00
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <h3 className="mb-4 text-xl font-bold text-slate-900">Your task</h3>
          <div
            aria-label="Information and Decision task brief"
            className="text-lg text-slate-600 leading-relaxed space-y-4"
          >
            {model.taskBrief}
          </div>
          {model.requirements && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3 text-slate-700">
                <strong className="text-sm font-bold uppercase tracking-wide text-slate-900">
                  Required
                </strong>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-base">
                  {model.requirements
                    .filter((item) => item.kind === "Required")
                    .map((item) => (
                      <li key={item.text}>{item.text}</li>
                    ))}
                </ul>
              </div>
              <div className="rounded-lg border border-indigo-100/60 bg-indigo-50/50 px-4 py-3 text-indigo-800">
                <strong className="text-sm font-bold uppercase tracking-wide">
                  Strongly preferred
                </strong>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-base">
                  {model.requirements
                    .filter((item) => item.kind !== "Required")
                    .map((item) => (
                      <li key={item.text}>{item.text}</li>
                    ))}
                </ul>
              </div>
            </div>
          )}
          <div className="mt-10 pt-6 border-t border-slate-100 flex justify-end">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="I_BEGIN"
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
