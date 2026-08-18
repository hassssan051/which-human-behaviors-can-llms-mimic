"use client";

import {
  Info,
  Calendar,
  Video,
  Users,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type {
  CourseModel,
  WorkflowComponentProps,
  WorkshopModel,
} from "../types";
import { ActionButton } from "../components/ActionButton";
import { GlobalActions } from "../components/GlobalActions";
import { Requirements } from "../components/Requirements";

type WorkshopScreenProps = WorkflowComponentProps & {
  workshop: WorkshopModel;
  feedback?: CourseModel["feedback"];
};

export function WorkshopScreen({
  presentation,
  onAction,
  disabled,
  workshop,
  feedback,
}: WorkshopScreenProps) {
  const isReady = workshop.status === "Workspace ready";

  return (
    <div className="workflow-stack">
      <Card className="panel overflow-hidden border-2 shadow-sm">
        <CardHeader className="bg-slate-50/50 pb-6 border-b border-slate-100">
          <span className="eyebrow text-indigo-600 font-bold tracking-wider text-xs uppercase">
            Workshop
          </span>
          <h2 className="workshop-name text-3xl font-extrabold tracking-tight mt-1 mb-4 text-slate-900">
            {workshop.name}
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-600">
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
              <Calendar className="w-4 h-4 text-indigo-500" />
              <span>{workshop.time}</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
              <Video className="w-4 h-4 text-indigo-500" />
              <span>{workshop.format}</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
              <Users className="w-4 h-4 text-indigo-500" />
              <span>{workshop.availability}</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="">
          <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-3xl">
            {workshop.description}
          </p>
          <div
            className={`mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg border ${isReady ? "bg-emerald-50 border-emerald-200" : "bg-slate-50 border-slate-200"}`}
          >
            <div className="flex items-center gap-2.5">
              {isReady ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-5 h-5 text-slate-400" />
              )}
              <div>
                <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Preparation Status
                </span>
                <span
                  className={`text-sm font-medium ${isReady ? "text-emerald-700" : "text-slate-700"}`}
                >
                  {workshop.status}
                </span>
              </div>
            </div>
            {!isReady && (
              <div className="text-xs font-medium text-slate-600 bg-slate-200/50 px-2.5 py-1 rounded">
                Action required below
              </div>
            )}
          </div>

          <Requirements requirements={workshop.requirements} />

          {feedback && (
            <div
              className="mt-6 flex items-start gap-3 p-3.5 rounded-lg border bg-slate-50 border-slate-200 text-slate-700"
              role="status"
            >
              <Info
                className="w-4 h-4 shrink-0 mt-0.5 text-slate-400"
                aria-hidden="true"
              />
              <div>
                <strong className="block text-sm font-semibold mb-0.5 text-slate-900">
                  {feedback.title}
                </strong>
                <p className="text-sm text-slate-600 m-0">{feedback.body}</p>
              </div>
            </div>
          )}

          <div className="mt-8 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-3">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_OPEN_BOARD"
              variant="default"
              disabled={disabled}
              // className="w-full sm:w-auto font-medium"
            >
              Open Practice Board
            </ActionButton>
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_ENROLL_ATTEMPT"
              variant="outline"
              // className="w-full sm:w-auto font-medium shadow-sm"
              disabled={disabled}
            >
              Enroll
            </ActionButton>
          </div>
        </CardContent>
      </Card>
      <GlobalActions
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
    </div>
  );
}
