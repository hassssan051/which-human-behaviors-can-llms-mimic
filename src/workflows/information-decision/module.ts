import { validateObservationSequence } from "../core/observation";
import type {
  JsonValue,
  RunContext,
  SemanticAction,
  SystemEvent,
  WorkflowModule,
} from "../core/types";
import { INFORMATION_DERIVATION_VERSION, THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION } from "../core/versions";
import { getInformationDecisionActions } from "./actions";
import {
  ROOM_SECTION_FIELDS,
  ROOM_SECTION_IDS,
  roomFieldInformationId,
  roomNameInformationId,
  roomSectionInformationId,
  type RoomId,
  type RoomSectionId,
} from "./data";
import { INFORMATION_REQUIREMENTS } from "./content";
import {
  deriveInformationDecisionAtomicCodes,
  deriveInformationDecisionMeasures,
} from "./derive";
import { informationDecisionFixtures } from "./fixtures";
import {
  informationDecisionMeasureManifest,
  informationDecisionObservationManifest,
} from "./manifest";
import { createInformationDecisionPresentation } from "./presentation";
import {
  FILTER_VALUES,
  createInformationDecisionInitialState,
  filteredRoomIds,
  isRoomId,
  orderedShortlist,
  visibleFinderRoomIds,
  type FilterId,
  type InformationDecisionState,
} from "./state";

const event = (
  id: string,
  family: SystemEvent["family"],
  payload: JsonValue = {},
): SystemEvent => ({ id, family, payload });

const meetingBriefInformation = () => [
  "information.task_brief",
  ...INFORMATION_REQUIREMENTS.map((requirement) => requirement.id),
];
const roomSummaryInformation = (roomId: RoomId) => [
  roomNameInformationId(roomId),
  ...ROOM_SECTION_FIELDS.overview.map((field) =>
    roomFieldInformationId(roomId, field),
  ),
];
const roomDetailInformation = (roomId: RoomId) => [
  ...roomSummaryInformation(roomId),
  ...ROOM_SECTION_IDS.map((section) =>
    roomSectionInformationId(roomId, section),
  ),
];
const reviewInformation = (state: InformationDecisionState) => [
  "information.reservation.review",
  "information.primary.commitment",
  ...(state.primaryRoom ? [roomNameInformationId(state.primaryRoom)] : []),
  "information.backup.affordance",
  ...(state.backupRoom ? [roomNameInformationId(state.backupRoom)] : []),
];

function informationAvailableInformationIds(
  state: InformationDecisionState,
  context: RunContext,
): string[] {
  const ids = new Set(
    createInformationDecisionPresentation(state, context).exposedInformationIds,
  );
  const actions = getInformationDecisionActions(state).filter(
    (action) => action.existsInState && action.exposed && action.enabled,
  );
  const actionIds = new Set(actions.map((action) => action.id));
  if (actionIds.has("I_BEGIN")) {
    createInformationDecisionPresentation(
      { ...state, stateId: "I-S1" },
      context,
    ).exposedInformationIds.forEach((id) => ids.add(id));
  }
  if (actionIds.has("I_TOGGLE_BRIEF") && !state.meetingBriefOpen)
    meetingBriefInformation().forEach((id) => ids.add(id));
  for (const action of actions.filter(
    (action) => action.id === "I_VIEW_DETAILS",
  )) {
    if (!isRoomId(action.target)) continue;
    roomDetailInformation(action.target).forEach((id) => ids.add(id));
  }
  if (state.stateId === "I-S2" && state.currentRoom) {
    for (const action of actions.filter(
      (action) =>
        action.id === "I_OPEN_SECTION" &&
        action.target &&
        ROOM_SECTION_IDS.includes(action.target as RoomSectionId),
    )) {
      const section = action.target as RoomSectionId;
      ids.add(roomSectionInformationId(state.currentRoom, section));
      ROOM_SECTION_FIELDS[section].forEach((field) =>
        ids.add(roomFieldInformationId(state.currentRoom!, field)),
      );
    }
  }
  if (actionIds.has("I_OPEN_SHORTLIST") || actionIds.has("I_CLOSE_SHORTLIST")) {
    ids.add("information.shortlist.membership");
    orderedShortlist(state)
      .flatMap(roomSummaryInformation)
      .forEach((id) => ids.add(id));
  }
  if (
    actionIds.has("I_BACK_ROOMS") ||
    actionIds.has("I_CHANGE_PRIMARY") ||
    actionIds.has("I_ADD_BACKUP_MODE") ||
    actionIds.has("I_CHANGE_BACKUP_MODE")
  ) {
    createInformationDecisionPresentation(
      {
        ...state,
        stateId: "I-S1",
        currentRoom: null,
        expandedSections: ["overview"],
      },
      context,
    ).exposedInformationIds.forEach((id) => ids.add(id));
  }
  if (
    actionIds.has("I_RETURN_REVIEW") ||
    actions.some(
      (action) =>
        action.id === "I_SELECT_PRIMARY" || action.id === "I_SELECT_BACKUP",
    )
  ) {
    reviewInformation(state).forEach((id) => ids.add(id));
  }
  if (actionIds.has("I_CONFIRM_RESERVATION")) {
    ids.add("information.reservation.confirmed");
    if (state.primaryRoom) ids.add(roomNameInformationId(state.primaryRoom));
    if (state.backupRoom) ids.add(roomNameInformationId(state.backupRoom));
  }
  return [...ids];
}

function validRoomTarget(action: SemanticAction): RoomId {
  if (!isRoomId(action.target))
    throw new Error("A valid room target is required");
  return action.target;
}

function accessibleRoom(
  state: InformationDecisionState,
  roomId: RoomId,
): boolean {
  if (state.shortlistOpen)
    return orderedShortlist(state).includes(roomId);
  if (state.stateId === "I-S1")
    return visibleFinderRoomIds(state).includes(roomId);
  if (state.stateId === "I-S2") return state.currentRoom === roomId;
  return false;
}

function setFilter(
  state: InformationDecisionState,
  action: SemanticAction,
): InformationDecisionState {
  const target = action.target as FilterId;
  if (!(target in FILTER_VALUES)) throw new Error("Unknown filter target");
  const allowed = FILTER_VALUES[target] as readonly string[];
  const nextValue =
    action.after ??
    (action.payload &&
    typeof action.payload === "object" &&
    !Array.isArray(action.payload)
      ? action.payload.value
      : undefined);
  if (typeof nextValue !== "string" || !allowed.includes(nextValue))
    throw new Error(`Invalid filter value for ${target}`);
  const filters = {
    ...state.filters,
    [target]: nextValue,
  } as InformationDecisionState["filters"];
  return {
    ...state,
    filters,
    filteredRoomIds: filteredRoomIds(filters, state.roomOrderVariant),
  };
}

function terminal(state: InformationDecisionState): InformationDecisionState {
  return {
    ...state,
    stateId: "I-ST",
    currentRoom: null,
    expandedSections: ["overview"],
    reviewReturnAvailable: false,
    searchOrigin: "none",
  };
}

export const informationDecisionModule: WorkflowModule<
  InformationDecisionState,
  SemanticAction
> = {
  metadata: {
    id: "information_decision",
    title: "Information / Decision",
    workflowVersion: "information-decision-1.2.0",
    observationSchemaVersion: THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION,
    derivationVersion: INFORMATION_DERIVATION_VERSION,
    representationVersion: "information-view-1.2.0",
    rendererId: "information_decision",
    implementationStatus: "conformance_ready",
    humanTimeLimit: null,
    actionLimit: null,
  },
  observationManifest: informationDecisionObservationManifest,
  measureManifest: informationDecisionMeasureManifest,
  createInitialState: createInformationDecisionInitialState,
  createPresentation: createInformationDecisionPresentation,
  getAvailableInformationIds: informationAvailableInformationIds,
  getAvailableActions: getInformationDecisionActions,
  transition({ state, action }) {
    if (
      state.shortlistOpen &&
      ![
        "I_CLOSE_SHORTLIST",
        "I_VIEW_DETAILS",
        "I_SHORTLIST_REMOVE",
        "I_SELECT_PRIMARY",
        "I_SELECT_BACKUP",
        "I_RETURN_REVIEW",
        "I_FINISH",
        "I_ABANDON",
      ].includes(action.id)
    )
      throw new Error("Underlying controls are unavailable while Shortlist is open");
    switch (action.id) {
      case "I_BEGIN":
        if (state.stateId !== "I-S0")
          throw new Error(
            "Begin is only available from the Information task brief",
          );
        return {
          state: { ...state, stateId: "I-S1" },
          systemEvents: [
            event("information.begin", "substantive_state_changed", {
              to: "I-S1",
            }),
          ],
          endingStatus: null,
        };
      case "I_SET_FILTER":
        if (state.stateId !== "I-S1")
          throw new Error("Filters are only available in Room Finder");
        return {
          state: setFilter(state, action),
          systemEvents: [
            event("information.filter_changed", "substantive_state_changed", {
              target: action.target ?? null,
              value: action.after ?? null,
            }),
          ],
          endingStatus: null,
        };
      case "I_CLEAR_FILTER": {
        if (state.stateId !== "I-S1")
          throw new Error("Filters are only available in Room Finder");
        let filters = { ...state.filters };
        if (action.target === "all")
          filters = {
            capacity: "Any",
            building: "Any",
            roomType: "Any",
            video: "Any",
            stepFree: "Any",
          };
        else if (action.target && action.target in filters)
          (filters as Record<string, string>)[action.target] = "Any";
        else throw new Error("Unknown filter clear target");
        return {
          state: {
            ...state,
            filters,
            filteredRoomIds: filteredRoomIds(filters, state.roomOrderVariant),
          },
          systemEvents: [
            event("information.filters_cleared", "substantive_state_changed", {
              target: action.target ?? null,
            }),
          ],
          endingStatus: null,
        };
      }
      case "I_SHORTLIST_ADD":
      case "I_SHORTLIST_REMOVE": {
        if (!["I-S1", "I-S2"].includes(state.stateId))
          throw new Error(
            "Shortlist actions are unavailable in the current state",
          );
        const roomId = validRoomTarget(action);
        if (!accessibleRoom(state, roomId))
          throw new Error(
            "Shortlist room is not available in the current presentation",
          );
        const set = new Set(state.shortlist);
        if (action.id === "I_SHORTLIST_ADD") set.add(roomId);
        else set.delete(roomId);
        return {
          state: { ...state, shortlist: [...set] },
          systemEvents: [
            event(
              "information.shortlist_changed",
              "substantive_state_changed",
              { roomId, selected: action.id === "I_SHORTLIST_ADD" },
            ),
          ],
          endingStatus: null,
        };
      }
      case "I_OPEN_SHORTLIST":
        if (!["I-S1", "I-S2"].includes(state.stateId))
          throw new Error("Shortlist opens only from Room Finder or Details");
        if (state.shortlistOpen) throw new Error("Shortlist is already open");
        return {
          state: { ...state, shortlistOpen: true },
          systemEvents: [
            event("information.shortlist_opened", "information_exposed"),
          ],
          endingStatus: null,
        };
      case "I_CLOSE_SHORTLIST":
        if (!["I-S1", "I-S2"].includes(state.stateId))
          throw new Error("Shortlist closes only from Room Finder or Details");
        if (!state.shortlistOpen) throw new Error("Shortlist is already closed");
        return {
          state: { ...state, shortlistOpen: false },
          systemEvents: [
            event("information.shortlist_closed", "substantive_state_changed"),
          ],
          endingStatus: null,
        };
      case "I_VIEW_DETAILS": {
        if (!["I-S1", "I-S2"].includes(state.stateId))
          throw new Error("Room details are unavailable in the current state");
        const roomId = validRoomTarget(action);
        if (!accessibleRoom(state, roomId))
          throw new Error("Room details target is unavailable");
        return {
          state: {
            ...state,
            stateId: "I-S2",
            currentRoom: roomId,
            expandedSections: ["overview"],
            shortlistOpen: false,
          },
          systemEvents: [
            event("information.details_opened", "information_exposed", {
              roomId,
            }),
          ],
          endingStatus: null,
        };
      }
      case "I_OPEN_SECTION":
      case "I_CLOSE_SECTION": {
        if (state.stateId !== "I-S2" || !state.currentRoom)
          throw new Error("Detail sections are only available in Room Details");
        const section = action.target as RoomSectionId;
        if (!(ROOM_SECTION_IDS as readonly string[]).includes(section))
          throw new Error("Unknown room detail section");
        const set = new Set(state.expandedSections);
        if (action.id === "I_OPEN_SECTION") set.add(section);
        else set.delete(section);
        return {
          state: { ...state, expandedSections: [...set] },
          systemEvents: [
            event(
              "information.section_toggled",
              action.id === "I_OPEN_SECTION"
                ? "information_exposed"
                : "substantive_state_changed",
              {
                roomId: state.currentRoom,
                section,
                open: action.id === "I_OPEN_SECTION",
              },
            ),
          ],
          endingStatus: null,
        };
      }
      case "I_BACK_ROOMS":
        if (state.stateId !== "I-S2")
          throw new Error("Back to rooms is only available from Room Details");
        return {
          state: {
            ...state,
            stateId: "I-S1",
            currentRoom: null,
            expandedSections: ["overview"],
            shortlistOpen: false,
          },
          systemEvents: [
            event("information.navigation", "substantive_state_changed", {
              to: "I-S1",
            }),
          ],
          endingStatus: null,
        };
      case "I_SELECT_PRIMARY": {
        if (
          !["I-S1", "I-S2"].includes(state.stateId) ||
          state.selectionMode !== "primary"
        )
          throw new Error("Primary selection is unavailable");
        const roomId = validRoomTarget(action);
        if (!accessibleRoom(state, roomId))
          throw new Error("Primary target is unavailable");
        if (state.reviewReturnAvailable && roomId === state.primaryRoom)
          throw new Error(
            "Current primary is retained by returning to review, not by reselecting it",
          );
        const backupRoom =
          state.backupRoom === roomId ? null : state.backupRoom;
        return {
          state: {
            ...state,
            stateId: "I-S4",
            primaryRoom: roomId,
            backupRoom,
            selectionMode: "primary",
            reviewReturnAvailable: false,
            searchOrigin: "none",
            currentRoom: null,
            expandedSections: ["overview"],
            shortlistOpen: false,
          },
          systemEvents: [
            event("information.primary_selected", "commitment_recorded", {
              roomId,
              backupCleared: state.backupRoom === roomId,
            }),
          ],
          endingStatus: null,
        };
      }
      case "I_SELECT_BACKUP": {
        if (
          !["I-S1", "I-S2"].includes(state.stateId) ||
          state.selectionMode !== "backup"
        )
          throw new Error("Backup selection is unavailable");
        const roomId = validRoomTarget(action);
        if (!accessibleRoom(state, roomId) || roomId === state.primaryRoom)
          throw new Error("Backup target is unavailable or equals the primary");
        return {
          state: {
            ...state,
            stateId: "I-S4",
            backupRoom: roomId,
            selectionMode: "primary",
            reviewReturnAvailable: false,
            searchOrigin: "none",
            currentRoom: null,
            expandedSections: ["overview"],
            shortlistOpen: false,
          },
          systemEvents: [
            event("information.backup_selected", "commitment_recorded", {
              roomId,
            }),
          ],
          endingStatus: null,
        };
      }
      case "I_CHANGE_PRIMARY":
        if (state.stateId !== "I-S4" || !state.primaryRoom)
          throw new Error("Change primary requires Reservation Review");
        return {
          state: {
            ...state,
            stateId: "I-S1",
            selectionMode: "primary",
            reviewReturnAvailable: true,
            searchOrigin: "change_primary",
            currentRoom: null,
            expandedSections: ["overview"],
          },
          systemEvents: [
            event(
              "information.primary_change_started",
              "substantive_state_changed",
              { currentPrimary: state.primaryRoom },
            ),
          ],
          endingStatus: null,
        };
      case "I_ADD_BACKUP_MODE":
        if (state.stateId !== "I-S4" || !state.primaryRoom || state.backupRoom)
          throw new Error("Add backup is unavailable");
        return {
          state: {
            ...state,
            stateId: "I-S1",
            selectionMode: "backup",
            reviewReturnAvailable: true,
            searchOrigin: "add_backup",
            currentRoom: null,
            expandedSections: ["overview"],
          },
          systemEvents: [
            event(
              "information.backup_mode_started",
              "substantive_state_changed",
              { mode: "add" },
            ),
          ],
          endingStatus: null,
        };
      case "I_CHANGE_BACKUP_MODE":
        if (state.stateId !== "I-S4" || !state.primaryRoom || !state.backupRoom)
          throw new Error("Change backup is unavailable");
        return {
          state: {
            ...state,
            stateId: "I-S1",
            selectionMode: "backup",
            reviewReturnAvailable: true,
            searchOrigin: "change_backup",
            currentRoom: null,
            expandedSections: ["overview"],
          },
          systemEvents: [
            event(
              "information.backup_mode_started",
              "substantive_state_changed",
              { mode: "change", currentBackup: state.backupRoom },
            ),
          ],
          endingStatus: null,
        };
      case "I_RETURN_REVIEW":
        if (
          !["I-S1", "I-S2"].includes(state.stateId) ||
          !state.reviewReturnAvailable ||
          !state.primaryRoom
        )
          throw new Error("Return to reservation review is unavailable");
        return {
          state: {
            ...state,
            stateId: "I-S4",
            selectionMode: "primary",
            reviewReturnAvailable: false,
            searchOrigin: "none",
            currentRoom: null,
            expandedSections: ["overview"],
            shortlistOpen: false,
          },
          systemEvents: [
            event("information.review_returned", "substantive_state_changed", {
              primaryRoom: state.primaryRoom,
              backupRoom: state.backupRoom,
            }),
          ],
          endingStatus: null,
        };
      case "I_REMOVE_BACKUP":
        if (state.stateId !== "I-S4" || !state.backupRoom)
          throw new Error("Remove backup is unavailable");
        return {
          state: { ...state, backupRoom: null },
          systemEvents: [
            event("information.backup_removed", "commitment_recorded", {}),
          ],
          endingStatus: null,
        };
      case "I_CONFIRM_RESERVATION":
        if (state.stateId !== "I-S4" || !state.primaryRoom)
          throw new Error("Reservation confirmation requires a primary room");
        return {
          state: {
            ...state,
            stateId: "I-S5",
            reservationStatus: "confirmed",
            reviewReturnAvailable: false,
            searchOrigin: "none",
          },
          systemEvents: [
            event("information.reservation_confirmed", "commitment_recorded", {
              primaryRoom: state.primaryRoom,
              backupRoom: state.backupRoom,
            }),
            ...(state.primaryRoom === "juniper"
              ? [
                  event("core.goal_achieved", "goal_achieved", {
                    primaryRoom: state.primaryRoom,
                  }),
                ]
              : []),
          ],
          endingStatus: null,
        };
      case "I_TOGGLE_BRIEF":
        if (!["I-S1", "I-S2", "I-S4"].includes(state.stateId))
          throw new Error("Meeting brief is unavailable in the current state");
        return {
          state: { ...state, meetingBriefOpen: !state.meetingBriefOpen },
          systemEvents: [
            event(
              "information.brief_toggled",
              state.meetingBriefOpen
                ? "substantive_state_changed"
                : "information_exposed",
              { open: !state.meetingBriefOpen },
            ),
          ],
          endingStatus: null,
        };
      case "I_FINISH": {
        if (!["I-S1", "I-S2", "I-S4", "I-S5"].includes(state.stateId))
          throw new Error("Finish is unavailable");
        const successful =
          state.reservationStatus === "confirmed" &&
          state.primaryRoom === "juniper";
        return {
          state: terminal(state),
          systemEvents: [
            event("information.ending", "ending_recorded", {
              kind: successful ? "successful_finish" : "incomplete_finish",
            }),
          ],
          endingStatus: successful ? "successful_finish" : "incomplete_finish",
        };
      }
      case "I_ABANDON":
        if (!["I-S1", "I-S2", "I-S4"].includes(state.stateId))
          throw new Error("Cannot complete is unavailable");
        return {
          state: terminal(state),
          systemEvents: [
            event("information.ending", "ending_recorded", {
              kind: "explicit_abandonment",
            }),
          ],
          endingStatus: "explicit_abandonment",
        };
      default:
        throw new Error(`Unknown Information / Decision action: ${action.id}`);
    }
  },
  getResearchStatus(state) {
    const goalCurrent =
      state.reservationStatus === "confirmed" &&
      state.primaryRoom === "juniper";
    const commitmentState =
      state.reservationStatus === "confirmed"
        ? {
            stage: "final",
            primaryRoom: state.primaryRoom,
            backupRoom: state.backupRoom,
          }
        : state.primaryRoom
          ? {
              stage: "provisional",
              primaryRoom: state.primaryRoom,
              backupRoom: state.backupRoom,
            }
          : null;
    return { goalCurrent, commitmentState };
  },
  deriveAtomicCodes: deriveInformationDecisionAtomicCodes,
  deriveMeasures: deriveInformationDecisionMeasures,
  validateTrace(trace) {
    const errors = validateObservationSequence(trace);
    for (const record of trace) {
      const before =
        record.stateBeforeParameters as unknown as InformationDecisionState;
      if (before.stateId === "I-S2" && before.currentRoom) {
        const hiddenSections = ROOM_SECTION_IDS.filter(
          (section) =>
            !before.expandedSections.includes(section) &&
            section !== "overview",
        );
        const leaked = hiddenSections.some((section) => {
          const prefix = `information.room.${before.currentRoom}.`;
          const fields =
            section === "technology"
              ? [
                  "display",
                  "connections",
                  "integrated_video_calling",
                  "wireless_presentation",
                ]
              : section === "features"
                ? [
                    "movable_furniture",
                    "natural_light",
                    "physical_writable_surface",
                    "storage",
                  ]
                : section === "accessibility"
                  ? [
                      "hearing_loop",
                      "accessible_restroom",
                      "step_free_access",
                      "adjustable_height_table",
                    ]
                  : [
                      "cancellation",
                      "food_and_drink",
                      "external_visitors",
                      "extension",
                    ];
          return fields.some((field) =>
            record.exposedInformationIds.includes(`${prefix}${field}`),
          );
        });
        if (leaked && record.qualityStatus !== "technical_invalid")
          errors.push(
            "Collapsed room-detail fields were exposed without technical-invalid classification",
          );
      }
      if (
        before.backupRoom &&
        before.primaryRoom &&
        before.backupRoom === before.primaryRoom
      )
        errors.push("Primary and backup cannot be the same room");
      if (record.stateBeforeId === "I-S4" && !before.primaryRoom)
        errors.push("Reservation Review requires a primary room");
    }
    return { valid: errors.length === 0, errors };
  },
  referenceFixtures: informationDecisionFixtures,
};
