"use client";

import {
  MapPin,
  Users,
  ArrowLeft,
  TreePine,
  CheckCircle2,
  Building2,
  Monitor,
  Projector,
  Accessibility,
  ClipboardList,
  Shapes,
  Folder,
  ArrowDownToLine,
  Bookmark,
  BookmarkMinus,
  Settings,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { InformationModel, WorkflowComponentProps } from "../types";
import { ActionButton } from "../components/ActionButton";
import { MeetingBrief } from "../components/MeetingBrief";
import { GlobalActions } from "../components/GlobalActions";

function getSectionIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes("tech"))
    return <Monitor className="h-5 w-5 text-slate-500" aria-hidden="true" />;
  if (lower.includes("feature"))
    return <Projector className="h-5 w-5 text-slate-500" aria-hidden="true" />;
  if (lower.includes("access"))
    return (
      <Accessibility className="h-5 w-5 text-slate-500" aria-hidden="true" />
    );
  if (lower.includes("polic"))
    return (
      <ClipboardList className="h-5 w-5 text-slate-500" aria-hidden="true" />
    );
  return <Settings className="h-5 w-5 text-slate-500" aria-hidden="true" />;
}

type Props = WorkflowComponentProps & {
  model: InformationModel;
  detail: NonNullable<InformationModel["detail"]>;
};

export function DetailsScreen({
  model,
  detail,
  presentation,
  onAction,
  disabled,
}: Props) {
  const selectionId =
    model.selectionMode === "backup" ? "I_SELECT_BACKUP" : "I_SELECT_PRIMARY";
  const selectionLabel =
    model.selectionMode === "backup"
      ? "Select as backup room"
      : "Select as primary room";

  return (
    <div className="workflow-stack">
      <MeetingBrief
        model={model}
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
      <Card className="panel border-0 shadow-none bg-transparent">
        <div className="mb-6">
          <ActionButton
            presentation={presentation}
            onAction={onAction}
            id="I_BACK_ROOMS"
            variant="ghost"
            className="text-slate-500 hover:text-slate-900 px-2 -ml-2"
            disabled={disabled}
          >
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Back to rooms
          </ActionButton>
          <ActionButton
            presentation={presentation}
            onAction={onAction}
            id="I_OPEN_SHORTLIST"
            variant="outline"
            className="ml-2"
            disabled={disabled}
          >
            <Bookmark aria-hidden="true" />
            Show Shortlist ({model.shortlistCount ?? 0})
          </ActionButton>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 mb-10">
          {/* Image Block */}
          <div className="w-full lg:w-[300px] h-[200px] shrink-0 rounded-2xl relative overflow-hidden bg-[#E6DFD5] border border-[#D5CDBD] flex items-center justify-center shadow-sm">
            <TreePine
              className="w-20 h-20 text-[#8B7C6E] opacity-70"
              aria-hidden="true"
            />
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur text-sm font-semibold text-slate-800 px-3 py-1.5 rounded-lg shadow-sm border border-white/20">
              {detail.name}
            </div>
          </div>

          {/* Details Top Info */}
          <div className="flex flex-col flex-1 min-w-0">
            <span className="uppercase text-xs font-extrabold text-[#2B3654] tracking-widest mb-2 opacity-80">
              Room Details
            </span>
            <h1 className="text-4xl sm:text-[2.75rem] font-extrabold text-[#1B254B] mb-5 tracking-tight leading-none">
              {detail.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-green-100/50 text-green-700 text-sm font-medium border border-green-200/50">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                Available
              </span>
              {detail.primaryMarker && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-sm font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {detail.primaryMarker}
                </span>
              )}
              {detail.backupMarker && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-sm font-medium bg-amber-100 text-amber-800 border border-amber-200">
                  {detail.backupMarker}
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-auto flex-wrap">
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="I_RETURN_REVIEW"
                variant="outline"
                className="w-full sm:w-auto justify-center bg-white text-[#475467] border-slate-200 hover:bg-slate-50 shadow-sm h-11 px-6"
                disabled={disabled}
              >
                Return to review
              </ActionButton>
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id={
                  detail.shortlisted ? "I_SHORTLIST_REMOVE" : "I_SHORTLIST_ADD"
                }
                target={detail.id}
                variant="outline"
                className={`w-full sm:w-auto justify-center shadow-sm h-11 px-6 ${detail.shortlisted ? "text-amber-700 border-amber-200 bg-amber-50 hover:bg-amber-100" : "bg-white text-[#475467] border-slate-200 hover:bg-slate-50"}`}
                disabled={disabled}
              >
                {detail.shortlisted ? (
                  <>
                    <BookmarkMinus
                      className="mr-2 h-4 w-4"
                      aria-hidden="true"
                    />
                    Remove
                  </>
                ) : (
                  <>
                    <Bookmark className="mr-2 h-4 w-4" aria-hidden="true" />
                    Shortlist
                  </>
                )}
              </ActionButton>
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id={selectionId}
                target={detail.id}
                variant="outline"
                className="w-full sm:w-auto justify-center bg-white text-[#475467] border-slate-200 hover:bg-slate-50 shadow-sm h-11 px-6"
                disabled={disabled}
              >
                {selectionLabel}
              </ActionButton>
            </div>
          </div>
        </div>

        {/* Accordions */}
        <div className="space-y-3">
          {detail.sections.map((section) => (
            <Accordion
              className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm"
              key={section.id}
              type="single"
              collapsible
              value={section.expanded ? section.id : ""}
              onValueChange={() =>
                onAction({
                  id: section.expanded ? "I_CLOSE_SECTION" : "I_OPEN_SECTION",
                  target: section.id,
                })
              }
            >
              <AccordionItem value={section.id} className="border-0">
                <AccordionTrigger
                  className="px-5 py-4 hover:bg-slate-50/50 text-slate-800 font-semibold text-base transition-colors"
                  disabled={disabled}
                >
                  <div className="flex items-center gap-3">
                    {getSectionIcon(section.label)}
                    {section.label}
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-5 pb-5 pt-1">
                  <ul className="list-disc pl-11 space-y-2 text-slate-600 text-sm">
                    {section.fields.map((field) => (
                      <li key={field.key}>
                        {field.label &&
                        field.label.trim() !== "" &&
                        field.label !== "Item" &&
                        field.label !== field.value ? (
                          <>
                            <span className="font-semibold text-slate-800">
                              {field.label}:
                            </span>{" "}
                            {field.value}
                          </>
                        ) : (
                          field.value
                        )}
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          ))}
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
