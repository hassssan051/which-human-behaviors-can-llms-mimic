"use client";

import { X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  InformationModel,
  WorkflowComponentProps,
  RoomSummary,
} from "../types";
import { ActionButton } from "./ActionButton";

export function ShortlistDrawer({
  model,
  presentation,
  onAction,
  disabled,
}: WorkflowComponentProps & { model: InformationModel }) {
  if (!model.shortlistOpen) return null;
  const rooms = model.shortlistedRooms ?? [];
  const selectionId =
    model.selectionMode === "backup" ? "I_SELECT_BACKUP" : "I_SELECT_PRIMARY";
  const selectionLabel =
    model.selectionMode === "backup" ? "Select as backup" : "Select as primary";
  return (
    <div
      className="shortlist-drawer-layer"
      role="dialog"
      aria-modal="true"
      aria-label="Shortlist"
    >
      <aside className="shortlist-drawer">
        <header className="shortlist-drawer-header">
          <div>
            <p className="eyebrow">Saved rooms</p>
            <h2>Shortlist ({rooms.length})</h2>
          </div>
          <ActionButton
            presentation={presentation}
            onAction={onAction}
            id="I_CLOSE_SHORTLIST"
            variant="ghost"
            disabled={disabled}
          >
            <X aria-hidden="true" />
          </ActionButton>
        </header>
        <div className="shortlist-drawer-content">
          {rooms.length === 0 ? (
            <p className="muted">No rooms have been shortlisted.</p>
          ) : (
            rooms.map((room: RoomSummary) => (
              <Card key={room.id} className="">
                <CardHeader>
                  <CardTitle>
                    {room.name}
                    <p className="room-location">
                      {room.building} · {room.floor} · Capacity{" "}
                      {room.capacity.replace(" people", "")} · {room.roomType}
                    </p>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-x-2">
                    <ActionButton
                      presentation={presentation}
                      onAction={onAction}
                      id="I_VIEW_DETAILS"
                      target={room.id}
                      disabled={disabled}
                    >
                      View details
                    </ActionButton>
                    <ActionButton
                      presentation={presentation}
                      onAction={onAction}
                      id="I_SHORTLIST_REMOVE"
                      target={room.id}
                      disabled={disabled}
                    >
                      Remove
                    </ActionButton>
                    <ActionButton
                      presentation={presentation}
                      onAction={onAction}
                      id={selectionId}
                      target={room.id}
                      disabled={disabled}
                    >
                      {selectionLabel}
                    </ActionButton>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
