"use client";

import {
  MapPin,
  Users,
  Eye,
  Bookmark,
  BookmarkMinus,
  TreePine,
  Clock,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import type {
  InformationModel,
  RoomSummary,
  WorkflowComponentProps,
} from "../types";
import { ActionButton, descriptor } from "./ActionButton";

type Props = WorkflowComponentProps & {
  room: RoomSummary;
  model: InformationModel;
  showDetails?: boolean;
};

export function RoomCard({
  room,
  model,
  presentation,
  onAction,
  disabled,
  showDetails = true,
}: Props) {
  const selectionId =
    model.selectionMode === "backup" ? "I_SELECT_BACKUP" : "I_SELECT_PRIMARY";
  const selectionLabel =
    model.selectionMode === "backup" ? "Select as backup" : "Select as primary";

  const viewDetailsAction = showDetails
    ? descriptor(presentation, "I_VIEW_DETAILS", room.id)
    : undefined;
  const isClickable = viewDetailsAction?.enabled;

  const handleCardClick = () => {
    if (isClickable) {
      onAction({ id: "I_VIEW_DETAILS", target: room.id });
    }
  };

  return (
    <Card
      className={`flex flex-col sm:flex-row overflow-hidden transition-all duration-200 border-slate-200 bg-[#F8F9FB] rounded-2xl p-3 sm:p-4 gap-4 sm:gap-6 ${room.primaryMarker || room.backupMarker ? "shadow-md ring-1 ring-indigo-500/20" : "shadow-sm hover:shadow-md"} ${isClickable ? "cursor-pointer" : ""}`}
      onClick={handleCardClick}
    >
      {/* Thumbnail Placeholder */}
      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#E6DFD5] shrink-0 flex items-center justify-center overflow-hidden border border-[#D5CDBD]">
        <TreePine
          className="w-10 h-10 text-[#8B7C6E] opacity-70"
          aria-hidden="true"
        />
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0 justify-center">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="text-[22px] font-bold text-[#2B3654] truncate">
            {room.name}
          </h3>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-green-100/50 text-green-700 text-sm font-medium border border-green-200/50">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            Available
          </span>
          {room.primaryMarker && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-sm font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
              {room.primaryMarker}
            </span>
          )}
          {room.backupMarker && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-sm font-medium bg-amber-100 text-amber-800 border border-amber-200">
              {room.backupMarker}
            </span>
          )}
        </div>

        <div className="flex items-center text-[#475467] text-sm mt-1 mb-4">
          <MapPin className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {room.building} <span className="mx-1.5">•</span> {room.floor}
        </div>

        {/* Badges Row */}
        <div className="flex flex-wrap items-center gap-2 mt-auto">
          <div className="flex items-center text-sm text-[#475467] bg-white rounded-lg px-3 py-1.5 border border-slate-200 shadow-sm">
            <Users className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
            Capacity: {room.capacity.replace(" people", "")}
          </div>
          <div className="flex items-center text-sm text-[#475467] bg-white rounded-lg px-3 py-1.5 border border-slate-200 shadow-sm">
            <Users className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
            {room.roomType}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2 shrink-0 w-full sm:w-44 justify-center">
        {showDetails && (
          <ActionButton
            presentation={presentation}
            onAction={onAction}
            id="I_VIEW_DETAILS"
            target={room.id}
            variant="outline"
            className="w-full justify-center bg-white text-[#475467] border-slate-200 hover:bg-slate-50 shadow-sm"
            disabled={disabled}
          >
            <Eye className="mr-2 h-4 w-4" aria-hidden="true" />
            View Details
          </ActionButton>
        )}
        <ActionButton
          presentation={presentation}
          onAction={onAction}
          id={room.shortlisted ? "I_SHORTLIST_REMOVE" : "I_SHORTLIST_ADD"}
          target={room.id}
          variant="outline"
          className={`w-full justify-center shadow-sm ${room.shortlisted ? "text-amber-700 border-amber-200 bg-amber-50 hover:bg-amber-100" : "bg-white text-[#475467] border-slate-200 hover:bg-slate-50"}`}
          disabled={disabled}
        >
          {room.shortlisted ? (
            <>
              <BookmarkMinus className="mr-2 h-4 w-4" aria-hidden="true" />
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
          target={room.id}
          variant="outline"
          className="w-full justify-center bg-white text-[#475467] border-slate-200 hover:bg-slate-50 shadow-sm"
          disabled={disabled}
        >
          {selectionLabel}
        </ActionButton>
      </div>
    </Card>
  );
}
