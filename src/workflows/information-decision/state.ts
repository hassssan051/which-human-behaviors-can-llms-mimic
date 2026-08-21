import type { JsonValue, RunContext, WorkflowState } from "../core/types";
import { ROOM_IDS, ROOMS, type RoomId, type RoomSectionId } from "./data";

export const ROOM_ORDER_VARIANTS = [
  "R1",
  "R2",
  "R3",
  "R4",
  "R5",
  "R6",
  "R7",
] as const;
export type RoomOrderVariant = (typeof ROOM_ORDER_VARIANTS)[number];

export const ROOM_ORDERS: Record<RoomOrderVariant, RoomId[]> = {
  R1: ["harbor", "cedar", "atlas", "willow", "juniper", "orchard", "summit"],
  R2: ["cedar", "atlas", "willow", "juniper", "orchard", "summit", "harbor"],
  R3: ["atlas", "willow", "juniper", "orchard", "summit", "harbor", "cedar"],
  R4: ["willow", "juniper", "orchard", "summit", "harbor", "cedar", "atlas"],
  R5: ["juniper", "orchard", "summit", "harbor", "cedar", "atlas", "willow"],
  R6: ["orchard", "summit", "harbor", "cedar", "atlas", "willow", "juniper"],
  R7: ["summit", "harbor", "cedar", "atlas", "willow", "juniper", "orchard"],
};

export type InformationStateId =
  | "I-S0"
  | "I-S1"
  | "I-S2"
  | "I-S4"
  | "I-S5"
  | "I-ST";
export type CapacityFilter = "Any" | "4+" | "6+" | "8+" | "10+" | "12+";
export type BuildingFilter =
  | "Any"
  | "North Building"
  | "South Building"
  | "East Building"
  | "West Building"
  | "Heritage Building";
export type RoomTypeFilter =
  | "Any"
  | "Project room"
  | "Collaboration room"
  | "Workshop room"
  | "Hybrid meeting room"
  | "Focus room"
  | "Conference room";
export type BooleanFilter = "Any" | "Yes" | "No";
export type SelectionMode = "primary" | "backup";
export type SearchOrigin =
  | "none"
  | "change_primary"
  | "add_backup"
  | "change_backup";

export interface RoomFilters {
  [key: string]: JsonValue;
  capacity: CapacityFilter;
  building: BuildingFilter;
  roomType: RoomTypeFilter;
  video: BooleanFilter;
  stepFree: BooleanFilter;
}

export interface InformationDecisionState extends WorkflowState {
  stateId: InformationStateId;
  roomOrderVariant: RoomOrderVariant;
  filters: RoomFilters;
  filteredRoomIds: RoomId[];
  shortlist: RoomId[];
  primaryRoom: RoomId | null;
  backupRoom: RoomId | null;
  selectionMode: SelectionMode;
  reviewReturnAvailable: boolean;
  searchOrigin: SearchOrigin;
  currentRoom: RoomId | null;
  expandedSections: RoomSectionId[];
  meetingBriefOpen: boolean;
  shortlistOpen: boolean;
  reservationStatus: "unconfirmed" | "confirmed";
}

export const FILTER_VALUES = {
  capacity: ["Any", "4+", "6+", "8+", "10+", "12+"] as const,
  building: [
    "Any",
    "North Building",
    "South Building",
    "East Building",
    "West Building",
    "Heritage Building",
  ] as const,
  roomType: [
    "Any",
    "Project room",
    "Collaboration room",
    "Workshop room",
    "Hybrid meeting room",
    "Focus room",
    "Conference room",
  ] as const,
  video: ["Any", "Yes", "No"] as const,
  stepFree: ["Any", "Yes", "No"] as const,
};
export type FilterId = keyof typeof FILTER_VALUES;

export function informationRoomOrderVariant(
  condition: RunContext["conditionVariant"],
): RoomOrderVariant {
  if (
    condition === null ||
    Array.isArray(condition) ||
    typeof condition !== "object"
  )
    throw new Error("Information / Decision requires a roomOrderVariant");
  const keys = Object.keys(condition);
  const value = condition.roomOrderVariant;
  if (
    keys.length !== 1 ||
    typeof value !== "string" ||
    !(ROOM_ORDER_VARIANTS as readonly string[]).includes(value)
  ) {
    throw new Error(
      "Information / Decision accepts exactly one R1-R7 roomOrderVariant",
    );
  }
  return value as RoomOrderVariant;
}

export function roomMatchesFilters(
  roomId: RoomId,
  filters: RoomFilters,
): boolean {
  const room = ROOMS[roomId];
  if (filters.capacity !== "Any") {
    const threshold = Number(filters.capacity.replace("+", ""));
    if (room.capacityNumber < threshold) return false;
  }
  if (filters.building !== "Any" && room.fields.building !== filters.building)
    return false;
  if (filters.roomType !== "Any" && room.fields.room_type !== filters.roomType)
    return false;
  if (filters.video !== "Any" && room.videoYes !== (filters.video === "Yes"))
    return false;
  if (
    filters.stepFree !== "Any" &&
    room.stepFreeYes !== (filters.stepFree === "Yes")
  )
    return false;
  return true;
}

export function filteredRoomIds(
  filters: RoomFilters,
  variant: RoomOrderVariant,
): RoomId[] {
  return ROOM_ORDERS[variant].filter((roomId) =>
    roomMatchesFilters(roomId, filters),
  );
}

export function createInformationDecisionInitialState(
  context: RunContext,
): InformationDecisionState {
  const roomOrderVariant = informationRoomOrderVariant(
    context.conditionVariant,
  );
  const filters: RoomFilters = {
    capacity: "Any",
    building: "Any",
    roomType: "Any",
    video: "Any",
    stepFree: "Any",
  };
  return {
    stateId: "I-S0",
    roomOrderVariant,
    filters,
    filteredRoomIds: filteredRoomIds(filters, roomOrderVariant),
    shortlist: [],
    primaryRoom: null,
    backupRoom: null,
    selectionMode: "primary",
    reviewReturnAvailable: false,
    searchOrigin: "none",
    currentRoom: null,
    expandedSections: ["overview"],
    meetingBriefOpen: false,
    shortlistOpen: false,
    reservationStatus: "unconfirmed",
  };
}

export function isRoomId(value: unknown): value is RoomId {
  return (
    typeof value === "string" && (ROOM_IDS as readonly string[]).includes(value)
  );
}

export function orderedShortlist(state: InformationDecisionState): RoomId[] {
  const set = new Set(state.shortlist);
  return ROOM_ORDERS[state.roomOrderVariant].filter((id) => set.has(id));
}

export function visibleFinderRoomIds(
  state: InformationDecisionState,
): RoomId[] {
  const visible = [...state.filteredRoomIds];
  if (
    state.reviewReturnAvailable &&
    state.primaryRoom &&
    !visible.includes(state.primaryRoom)
  )
    visible.push(state.primaryRoom);
  const order = ROOM_ORDERS[state.roomOrderVariant];
  return order.filter((id) => visible.includes(id));
}
