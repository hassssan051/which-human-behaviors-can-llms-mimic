"use client";

import type { Presentation, SemanticAction } from "@/workflows/core/types";

export type SendAction = (
  action: Pick<SemanticAction, "id" | "target" | "before" | "after" | "payload">
) => void;

export type RoomSummary = {
  id: string;
  name: string;
  building: string;
  floor: string;
  capacity: string;
  roomType: string;
  shortlisted?: boolean;
  primaryMarker?: string | null;
  backupMarker?: string | null;
};

export type InformationModel = {
  screen:
    | "brief"
    | "finder"
    | "details"
    | "review"
    | "confirmed"
    | "terminal";
  taskBrief?: string;
  requirements?: Array<{ kind: string; text: string }>;
  meetingBriefOpen?: boolean;
  filters?: Record<string, string>;
  filterOptions?: Record<string, string[]>;
  resultCount?: number;
  emptyMessage?: string | null;
  rooms?: RoomSummary[];
  shortlistCount?: number;
  shortlistOpen?: boolean;
  shortlistedRooms?: RoomSummary[];
  selectionMode?: "primary" | "backup";
  reviewReturnAvailable?: boolean;
  primaryRoom?: RoomSummary | null;
  backupRoom?: RoomSummary | null;
  detail?: RoomSummary & {
    sections: Array<{
      id: string;
      label: string;
      expanded: boolean;
      fields: Array<{ key: string; label: string; value: string }>;
    }>;
  };
  review?: {
    time: string;
    primary: string | null;
    backup: string | null;
    backupExplanation: string;
  };
  confirmation?: {
    title: string;
    time: string;
    primary: string | null;
    backup: string | null;
  };
};

export type WorkflowComponentProps = {
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
};
