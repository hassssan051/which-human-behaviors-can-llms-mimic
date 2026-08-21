"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import type { InformationModel, WorkflowComponentProps } from "../types";
import { ActionButton } from "../components/ActionButton";
import { MeetingBrief } from "../components/MeetingBrief";
import { GlobalActions } from "../components/GlobalActions";

type Props = WorkflowComponentProps & {
  model: InformationModel;
  review: NonNullable<InformationModel["review"]>;
};

export function ReviewScreen({
  model,
  review,
  presentation,
  onAction,
  disabled,
}: Props) {
  return (
    <div className="workflow-stack">
      <MeetingBrief
        model={model}
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
      <Card className="panel border-0 shadow-none bg-transparent">
        <div className="mb-">
          <ActionButton
            presentation={presentation}
            onAction={onAction}
            id="I_CHANGE_PRIMARY"
            variant="ghost"
            className="text-slate-500 hover:text-slate-900 px-2 -ml-2"
            disabled={disabled}
          >
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Back to rooms
          </ActionButton>
        </div>

        <div className="mb-">
          <span className="uppercase text-xs font-extrabold text-[#2B3654] tracking-widest mb-2 opacity-80 block">
            Review reservation
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#1B254B] tracking-tight leading-none">
            {review.time}
          </p>
        </div>

        <div className="space-y-6">
          {/* Primary Room Section */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="uppercase text-xs font-bold text-slate-500 tracking-wider mb-2">
              Primary Room
            </p>
            <div className="text-2xl font-bold text-slate-900 mb-4">
              {review.primary}
            </div>
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="I_CHANGE_PRIMARY"
              variant="outline"
              className="text-slate-600 border-slate-200 hover:bg-slate-50 shadow-sm"
              disabled={disabled}
            >
              Change primary
            </ActionButton>
          </div>

          {/* Optional Backup Section */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="uppercase text-xs font-bold text-slate-500 tracking-wider mb-2">
              Optional Backup
            </p>
            <div className="text-xl font-semibold text-slate-900 mb-2">
              {review.backup ?? "No backup selected"}
            </div>
            <p className="text-sm text-slate-600 mb-4 max-w-md">
              {review.backupExplanation}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {review.backup ? (
                <>
                  <ActionButton
                    presentation={presentation}
                    onAction={onAction}
                    id="I_CHANGE_BACKUP_MODE"
                    variant="outline"
                    className="text-slate-600 border-slate-200 hover:bg-slate-50 shadow-sm bg-white"
                    disabled={disabled}
                  >
                    Change backup
                  </ActionButton>
                  <ActionButton
                    presentation={presentation}
                    onAction={onAction}
                    id="I_REMOVE_BACKUP"
                    variant="ghost"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    disabled={disabled}
                  >
                    Remove backup
                  </ActionButton>
                </>
              ) : (
                <ActionButton
                  presentation={presentation}
                  onAction={onAction}
                  id="I_ADD_BACKUP_MODE"
                  variant="outline"
                  className="text-slate-600 border-slate-200 hover:bg-slate-50 shadow-sm bg-white"
                  disabled={disabled}
                >
                  Add backup room
                </ActionButton>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Progression Action */}
        <div className="mt-10 pt-6 border-t border-slate-200 flex justify-end">
          <ActionButton
            presentation={presentation}
            onAction={onAction}
            id="I_CONFIRM_RESERVATION"
            variant="default"
            className="w-full sm:w-auto rounded-lg px-8 h-12 bg-[#2B3654] hover:bg-[#1B254B] text-white shadow-sm font-bold text-base"
            disabled={disabled}
          >
            Confirm reservation
          </ActionButton>
        </div>
      </Card>
      <GlobalActions
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
    </div>
  );
}
