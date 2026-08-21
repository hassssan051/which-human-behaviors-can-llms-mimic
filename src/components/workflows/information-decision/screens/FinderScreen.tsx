"use client";

import { Bookmark, Filter, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import type { InformationModel, WorkflowComponentProps } from "../types";
import { ActionButton, descriptor } from "../components/ActionButton";
import {
  MeetingBriefContent,
  MeetingBriefControl,
} from "../components/MeetingBrief";
import { RoomCard } from "../components/RoomCard";
import { GlobalActions } from "../components/GlobalActions";

const FILTER_LABELS: Record<string, string> = {
  capacity: "Capacity",
  building: "Building",
  roomType: "Room type",
  video: "Integrated video calling",
  stepFree: "Step-free access",
};

type Props = WorkflowComponentProps & { model: InformationModel };

export function FinderScreen({
  model,
  presentation,
  onAction,
  disabled,
}: Props) {
  return (
    <div className="workflow-stack">
      <Card className="panel room-finder-controls">
        <Collapsible
          className="room-finder-shell"
          open={model.meetingBriefOpen}
        >
          <CardHeader>
            <div className="workflow-card-heading">
              <div>
                <span className="eyebrow">Room Finder</span>
                <CardTitle>
                  {model.selectionMode === "backup"
                    ? "Choose an optional backup room"
                    : model.reviewReturnAvailable
                      ? "Change primary room"
                      : "Available rooms"}
                </CardTitle>
              </div>
              <div className="room-finder-header-actions">
                <MeetingBriefControl
                  model={model}
                  presentation={presentation}
                  onAction={onAction}
                  disabled={disabled}
                  compact
                />

                <ActionButton
                  presentation={presentation}
                  onAction={onAction}
                  id="I_OPEN_SHORTLIST"
                  variant="outline"
                  disabled={disabled}
                >
                  <Bookmark aria-hidden="true" />
                  Show Shortlist ({model.shortlistCount ?? 0})
                </ActionButton>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <CollapsibleContent className="room-finder-brief">
              <MeetingBriefContent model={model} />
            </CollapsibleContent>
            <div className="filter-grid">
              {["video", "building", "stepFree", "roomType", "capacity"].map(
                (filterId) => {
                  const value = model.filters?.[filterId];
                  if (value === undefined) return null;
                  const action = descriptor(
                    presentation,
                    "I_SET_FILTER",
                    filterId,
                  );
                  if (!action) return null;
                  const options = model.filterOptions?.[filterId] ?? [];
                  return (
                    <label className="workflow-control-field" key={filterId}>
                      <span>{FILTER_LABELS[filterId] ?? filterId}</span>
                      <NativeSelect
                        aria-label={FILTER_LABELS[filterId] ?? filterId}
                        value={value}
                        disabled={disabled || !action.enabled}
                        onChange={(event) => {
                          const next = event.currentTarget.value;
                          if (next !== value)
                            onAction({
                              id: "I_SET_FILTER",
                              target: filterId,
                              after: next,
                            });
                        }}
                      >
                        {options.map((option) => (
                          <NativeSelectOption key={option} value={option}>
                            {option}
                          </NativeSelectOption>
                        ))}
                      </NativeSelect>
                    </label>
                  );
                },
              )}
            </div>
            <div className="flex items-center gap-2 justify-between w-full">
              <span className="text-sm font-medium text-slate-500 flex items-center gap-2">
                <Filter aria-hidden="true" />
                {model.resultCount ?? 0} rooms shown
              </span>
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="I_CLEAR_FILTER"
                target="all"
                variant="ghost"
                disabled={disabled}
              >
                Clear filters
              </ActionButton>
            </div>
            <div className="flex items-center justify-end">
              {model.reviewReturnAvailable && (
                <ActionButton
                  presentation={presentation}
                  onAction={onAction}
                  id="I_RETURN_REVIEW"
                  variant="secondary"
                  className="w-fit"
                  disabled={disabled}
                >
                  <ArrowRight aria-hidden="true" className="mr-2 h-4 w-4" />
                  Review Reservation
                </ActionButton>
              )}
            </div>
            {model.emptyMessage && (
              <div className="workflow-feedback" role="status">
                <div>
                  <strong>{model.emptyMessage.split(". ")[0]}.</strong>
                  <p>{model.emptyMessage.split(". ").slice(1).join(". ")}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Collapsible>
      </Card>
      <ol className="room-list" aria-label="Rooms in assigned order">
        {(model.rooms ?? []).map((room, index) => (
          <li
            key={room.id}
            aria-posinset={index + 1}
            aria-setsize={model.rooms?.length ?? 0}
          >
            <span className="room-order-index" aria-hidden="true">
              {index + 1}
            </span>
            <RoomCard
              room={room}
              model={model}
              presentation={presentation}
              onAction={onAction}
              disabled={disabled}
            />
          </li>
        ))}
      </ol>

      <GlobalActions
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
    </div>
  );
}
