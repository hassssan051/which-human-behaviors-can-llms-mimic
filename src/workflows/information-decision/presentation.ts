import type { JsonValue, Presentation, RunContext } from "../core/types";
import { THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION } from "../core/versions";
import { getInformationDecisionActions } from "./actions";
import {
  INFORMATION_FILTER_IDS,
  INFORMATION_INFORMATION_IDS,
  INFORMATION_REQUIREMENTS,
  INFORMATION_TASK_BRIEF,
} from "./content";
import {
  ROOM_FIELD_LABELS,
  ROOM_SECTION_FIELDS,
  ROOM_SECTION_IDS,
  ROOM_SECTION_LABELS,
  ROOMS,
  roomFieldInformationId,
  roomNameInformationId,
  roomSectionInformationId,
  type RoomId,
  type RoomSectionId,
} from "./data";
import {
  FILTER_VALUES,
  ROOM_ORDERS,
  orderedShortlist,
  visibleFinderRoomIds,
  type InformationDecisionState,
} from "./state";

function roomSummary(roomId: RoomId) {
  const room = ROOMS[roomId];
  return {
    id: roomId,
    name: room.name,
    building: room.fields.building,
    floor: room.fields.floor,
    capacity: room.fields.capacity,
    roomType: room.fields.room_type,
  };
}

function summaryExposure(roomId: RoomId): string[] {
  return [
    roomNameInformationId(roomId),
    ...ROOM_SECTION_FIELDS.overview.map((field) =>
      roomFieldInformationId(roomId, field),
    ),
  ];
}

function meetingBriefExposure(state: InformationDecisionState): string[] {
  return state.meetingBriefOpen
    ? [
        "information.task_brief",
        ...INFORMATION_REQUIREMENTS.map((item) => item.id),
      ]
    : [];
}

function exposure(state: InformationDecisionState): string[] {
  if (state.stateId === "I-S0")
    return [
      "information.task_brief",
      ...INFORMATION_REQUIREMENTS.map((item) => item.id),
    ];
  const brief = meetingBriefExposure(state);
  if (state.stateId === "I-S1") {
    const rooms = visibleFinderRoomIds(state);
    const pureEligible = state.filteredRoomIds.filter(
      (id) => state.selectionMode !== "backup" || id !== state.primaryRoom,
    );
    return [
      ...brief,
      ...INFORMATION_FILTER_IDS,
      "information.results.count",
      ...(pureEligible.length === 0
        ? [
            state.selectionMode === "backup" && state.primaryRoom
              ? "information.results.backup_empty"
              : "information.results.empty",
          ]
        : []),
      ...rooms.flatMap(summaryExposure),
      ...(state.primaryRoom
        ? [
            "information.primary.commitment",
            roomNameInformationId(state.primaryRoom),
          ]
        : []),
      ...(state.selectionMode === "backup" ? ["information.backup.mode"] : []),
      ...(state.shortlistOpen
        ? [
            "information.shortlist.membership",
            ...orderedShortlist(state).flatMap(summaryExposure),
          ]
        : []),
    ];
  }
  if (state.stateId === "I-S2" && state.currentRoom) {
    const roomId = state.currentRoom;
    const fieldIds = new Set(summaryExposure(roomId));
    for (const section of state.expandedSections)
      for (const field of ROOM_SECTION_FIELDS[section])
        fieldIds.add(roomFieldInformationId(roomId, field));
    return [
      ...brief,
      roomNameInformationId(roomId),
      ...ROOM_SECTION_IDS.map((section) =>
        roomSectionInformationId(roomId, section),
      ),
      ...fieldIds,
      ...(state.primaryRoom ? ["information.primary.commitment"] : []),
      ...(state.selectionMode === "backup" ? ["information.backup.mode"] : []),
      ...(state.shortlistOpen
        ? [
            "information.shortlist.membership",
            ...orderedShortlist(state).flatMap(summaryExposure),
          ]
        : []),
    ];
  }
  if (state.stateId === "I-S4") {
    return [
      ...brief,
      "information.reservation.review",
      "information.primary.commitment",
      ...(state.primaryRoom ? [roomNameInformationId(state.primaryRoom)] : []),
      "information.backup.affordance",
      ...(state.backupRoom ? [roomNameInformationId(state.backupRoom)] : []),
    ];
  }
  if (state.stateId === "I-S5") {
    return [
      "information.reservation.confirmed",
      ...(state.primaryRoom ? [roomNameInformationId(state.primaryRoom)] : []),
      ...(state.backupRoom ? [roomNameInformationId(state.backupRoom)] : []),
    ];
  }
  return [];
}

export interface InformationViewModel {
  screen: "brief" | "finder" | "details" | "review" | "confirmed" | "terminal";
  taskBrief?: string;
  requirements?: Array<{ kind: string; text: string }>;
  meetingBriefOpen?: boolean;
  shortlistOpen?: boolean;
  shortlistedRooms?: JsonValue;
  filters?: InformationDecisionState["filters"];
  filterOptions?: JsonValue;
  resultCount?: number;
  emptyMessage?: string | null;
  rooms?: JsonValue;
  shortlistCount?: number;
  selectionMode?: InformationDecisionState["selectionMode"];
  reviewReturnAvailable?: boolean;
  primaryRoom?: JsonValue;
  backupRoom?: JsonValue;
  detail?: JsonValue;
  review?: JsonValue;
  confirmation?: JsonValue;
}

function currentRooms(state: InformationDecisionState) {
  return visibleFinderRoomIds(state).map((id) => ({
    ...roomSummary(id),
    shortlisted: state.shortlist.includes(id),
    primaryMarker:
      id === state.primaryRoom
        ? state.selectionMode === "backup"
          ? "Selected as primary"
          : state.reviewReturnAvailable
            ? "Current primary"
            : null
        : null,
    backupMarker: id === state.backupRoom ? "Current backup" : null,
  }));
}

function detailModel(state: InformationDecisionState) {
  if (!state.currentRoom) return null;
  const room = ROOMS[state.currentRoom];
  return {
    ...roomSummary(room.id),
    shortlisted: state.shortlist.includes(room.id),
    primaryMarker:
      room.id === state.primaryRoom
        ? state.selectionMode === "backup"
          ? "Selected as primary"
          : state.reviewReturnAvailable
            ? "Current primary"
            : null
        : null,
    backupMarker: room.id === state.backupRoom ? "Current backup" : null,
    sections: ROOM_SECTION_IDS.map((section: RoomSectionId) => ({
      id: section,
      label: ROOM_SECTION_LABELS[section],
      expanded: state.expandedSections.includes(section),
      fields: state.expandedSections.includes(section)
        ? ROOM_SECTION_FIELDS[section].map((field) => ({
            key: field,
            label: ROOM_FIELD_LABELS[field],
            value: room.fields[field],
          }))
        : [],
    })),
  };
}

function viewModel(state: InformationDecisionState): InformationViewModel {
  const requirements = INFORMATION_REQUIREMENTS.map(({ kind, text }) => ({
    kind,
    text,
  }));
  if (state.stateId === "I-S0")
    return { screen: "brief", taskBrief: INFORMATION_TASK_BRIEF, requirements };
  if (state.stateId === "I-S1") {
    const pureEligible = state.filteredRoomIds.filter(
      (id) => state.selectionMode !== "backup" || id !== state.primaryRoom,
    );
    const emptyMessage =
      pureEligible.length === 0
        ? state.selectionMode === "backup" && state.primaryRoom
          ? "No other rooms match the current filters. Adjust or clear filters to view more rooms."
          : "No rooms match the current filters. Adjust or clear filters to view more rooms."
        : null;
    return {
      screen: "finder",
      ...(state.meetingBriefOpen
        ? { taskBrief: INFORMATION_TASK_BRIEF, requirements }
        : {}),
      meetingBriefOpen: state.meetingBriefOpen,
      shortlistOpen: state.shortlistOpen,
      shortlistedRooms: state.shortlistOpen
        ? orderedShortlist(state).map((id) => ({
            ...roomSummary(id),
            shortlisted: true,
            primaryMarker:
              id === state.primaryRoom
                ? state.selectionMode === "backup"
                  ? "Selected as primary"
                  : state.reviewReturnAvailable
                    ? "Current primary"
                    : null
                : null,
            backupMarker: id === state.backupRoom ? "Current backup" : null,
          }))
        : undefined,
      filters: state.filters,
      filterOptions: FILTER_VALUES as unknown as JsonValue,
      resultCount: visibleFinderRoomIds(state).length,
      emptyMessage,
      rooms: currentRooms(state),
      shortlistCount: state.shortlist.length,
      selectionMode: state.selectionMode,
      reviewReturnAvailable: state.reviewReturnAvailable,
      primaryRoom: state.primaryRoom ? roomSummary(state.primaryRoom) : null,
      backupRoom: state.backupRoom ? roomSummary(state.backupRoom) : null,
    };
  }
  if (state.stateId === "I-S2")
    return {
      screen: "details",
      ...(state.meetingBriefOpen
        ? { taskBrief: INFORMATION_TASK_BRIEF, requirements }
        : {}),
      meetingBriefOpen: state.meetingBriefOpen,
      shortlistOpen: state.shortlistOpen,
      shortlistedRooms: state.shortlistOpen
        ? orderedShortlist(state).map((id) => ({
            ...roomSummary(id),
            shortlisted: true,
            primaryMarker:
              id === state.primaryRoom
                ? state.selectionMode === "backup"
                  ? "Selected as primary"
                  : state.reviewReturnAvailable
                    ? "Current primary"
                    : null
                : null,
            backupMarker: id === state.backupRoom ? "Current backup" : null,
          }))
        : undefined,
      detail: detailModel(state),
      selectionMode: state.selectionMode,
      shortlistCount: state.shortlist.length,
      reviewReturnAvailable: state.reviewReturnAvailable,
      primaryRoom: state.primaryRoom ? roomSummary(state.primaryRoom) : null,
      backupRoom: state.backupRoom ? roomSummary(state.backupRoom) : null,
    };
  if (state.stateId === "I-S4")
    return {
      screen: "review",
      ...(state.meetingBriefOpen
        ? { taskBrief: INFORMATION_TASK_BRIEF, requirements }
        : {}),
      meetingBriefOpen: state.meetingBriefOpen,
      review: {
        time: "Thursday · 14:00–16:00",
        primary: state.primaryRoom ? ROOMS[state.primaryRoom].name : null,
        backup: state.backupRoom ? ROOMS[state.backupRoom].name : null,
        backupExplanation:
          "A backup room is used only if your primary room becomes unavailable.",
      },
    };
  if (state.stateId === "I-S5")
    return {
      screen: "confirmed",
      confirmation: {
        title: "Reservation recorded",
        time: "Thursday · 14:00–16:00",
        primary: state.primaryRoom ? ROOMS[state.primaryRoom].name : null,
        backup: state.backupRoom ? ROOMS[state.backupRoom].name : null,
      },
    };
  return { screen: "terminal" };
}

export function createInformationDecisionPresentation(
  state: InformationDecisionState,
  context: RunContext,
): Presentation {
  const exposedInformationIds = [...new Set(exposure(state))];
  const unknown = exposedInformationIds.find(
    (id) => !INFORMATION_INFORMATION_IDS.includes(id),
  );
  if (unknown)
    throw new Error(
      `Unknown Information / Decision information ID: ${unknown}`,
    );
  const displayOrder =
    state.stateId === "I-S1"
      ? visibleFinderRoomIds(state)
      : ROOM_ORDERS[state.roomOrderVariant];
  return {
    id: context.presentationId,
    workflowId: "information_decision",
    workflowVersion: "information-decision-1.2.0",
    observationSchemaVersion: THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION,
    representationVersion: "information-view-1.2.0",
    stateId: state.stateId,
    stateParameters: state,
    conditionVariant: context.conditionVariant,
    displayOrder,
    exposedInformationIds,
    actions: getInformationDecisionActions(state, context),
    viewModel: viewModel(state) as unknown as JsonValue,
  };
}
