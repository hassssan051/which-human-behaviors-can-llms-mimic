import type { ActionDescriptor, RunContext } from "../core/types";
import { ROOM_SECTION_IDS, ROOMS, type RoomId } from "./data";
import {
  FILTER_VALUES,
  orderedShortlist,
  visibleFinderRoomIds,
  type FilterId,
  type InformationDecisionState,
} from "./state";

export const INFORMATION_DECISION_ACTION_IDS = [
  "I_BEGIN",
  "I_SET_FILTER",
  "I_CLEAR_FILTER",
  "I_VIEW_DETAILS",
  "I_OPEN_SECTION",
  "I_CLOSE_SECTION",
  "I_SHORTLIST_ADD",
  "I_SHORTLIST_REMOVE",
  "I_OPEN_SHORTLIST",
  "I_CLOSE_SHORTLIST",
  "I_BACK_ROOMS",
  "I_SELECT_PRIMARY",
  "I_CHANGE_PRIMARY",
  "I_RETURN_REVIEW",
  "I_ADD_BACKUP_MODE",
  "I_CHANGE_BACKUP_MODE",
  "I_SELECT_BACKUP",
  "I_REMOVE_BACKUP",
  "I_CONFIRM_RESERVATION",
  "I_TOGGLE_BRIEF",
  "I_FINISH",
  "I_ABANDON",
] as const;

export type InformationActionId =
  (typeof INFORMATION_DECISION_ACTION_IDS)[number];

const d = (
  input: Omit<ActionDescriptor, "existsInState" | "exposed" | "enabled"> &
    Partial<Pick<ActionDescriptor, "enabled">>,
): ActionDescriptor => ({
  ...input,
  existsInState: true,
  exposed: true,
  enabled: input.enabled ?? true,
});

function roomActions(
  state: InformationDecisionState,
  roomId: RoomId,
  includeDetails = true,
): ActionDescriptor[] {
  const actions: ActionDescriptor[] = [];
  if (includeDetails)
    actions.push(
      d({
        id: "I_VIEW_DETAILS",
        family: "open_information",
        label: `View details for ${ROOMS[roomId].name}`,
        target: roomId,
      }),
    );
  actions.push(
    d({
      id: state.shortlist.includes(roomId)
        ? "I_SHORTLIST_REMOVE"
        : "I_SHORTLIST_ADD",
      family: state.shortlist.includes(roomId)
        ? "remove_from_set"
        : "add_to_set",
      label: state.shortlist.includes(roomId)
        ? `Remove ${ROOMS[roomId].name} from shortlist`
        : `Shortlist ${ROOMS[roomId].name}`,
      target: roomId,
    }),
  );
  if (state.selectionMode === "backup") {
    if (roomId !== state.primaryRoom)
      actions.push(
        d({
          id: "I_SELECT_BACKUP",
          family: "commit_provisional",
          label: `Select ${ROOMS[roomId].name} as backup`,
          target: roomId,
        }),
      );
  } else {
    if (!(state.reviewReturnAvailable && roomId === state.primaryRoom))
      actions.push(
        d({
          id: "I_SELECT_PRIMARY",
          family: "commit_provisional",
          label: `Select ${ROOMS[roomId].name} as primary`,
          target: roomId,
        }),
      );
  }
  return actions;
}

function globalActions(state: InformationDecisionState): ActionDescriptor[] {
  if (state.stateId === "I-S5")
    return [d({ id: "I_FINISH", family: "finish", label: "Finish workflow" })];
  if (["I-S1", "I-S2", "I-S4"].includes(state.stateId))
    return [
      d({ id: "I_FINISH", family: "finish", label: "Finish workflow" }),
      d({ id: "I_ABANDON", family: "abandon", label: "Cannot complete" }),
    ];
  return [];
}

function shortlistDrawerActions(
  state: InformationDecisionState,
): ActionDescriptor[] {
  return [
    ...orderedShortlist(state).flatMap((roomId) =>
      roomActions(state, roomId),
    ),
    d({
      id: "I_CLOSE_SHORTLIST",
      family: "close_information",
      label: "Close shortlist",
    }),
    ...(state.reviewReturnAvailable
      ? [
          d({
            id: "I_RETURN_REVIEW",
            family: "navigate",
            label: "Return to reservation review",
          }),
        ]
      : []),
    ...globalActions(state),
  ];
}

export function getInformationDecisionActions(
  state: InformationDecisionState,
  _context?: RunContext,
): ActionDescriptor[] {
  if (state.stateId === "I-S0")
    return [d({ id: "I_BEGIN", family: "navigate", label: "Begin" })];
  if (state.stateId === "I-ST") return [];
  if (state.shortlistOpen && ["I-S1", "I-S2"].includes(state.stateId))
    return shortlistDrawerActions(state);
  const brief = [
    d({
      id: "I_TOGGLE_BRIEF",
      family: state.meetingBriefOpen ? "close_information" : "open_information",
      label: state.meetingBriefOpen
        ? "Hide meeting brief"
        : "Show meeting brief",
      target: "meeting_brief",
    }),
  ];

  if (state.stateId === "I-S1") {
    const filters = (Object.keys(FILTER_VALUES) as FilterId[]).map((filterId) =>
      d({
        id: "I_SET_FILTER",
        family: "apply_filter",
        label: `Set ${filterId} filter`,
        target: filterId,
        payloadSchema: { allowedValues: [...FILTER_VALUES[filterId]] },
      }),
    );
    const actions = [
      ...filters,
      ...(Object.values(state.filters).some((value) => value !== "Any")
        ? [
            d({
              id: "I_CLEAR_FILTER",
              family: "clear_filter",
              label: "Clear filters",
              target: "all",
            }),
          ]
        : []),
      d({
        id: "I_OPEN_SHORTLIST",
        family: "open_information",
        label: "Open shortlist",
      }),
      ...visibleFinderRoomIds(state).flatMap((roomId) =>
        roomActions(state, roomId),
      ),
      ...(state.reviewReturnAvailable
        ? [
            d({
              id: "I_RETURN_REVIEW",
              family: "navigate",
              label: "Return to reservation review",
            }),
          ]
        : []),
      ...brief,
      ...globalActions(state),
    ];
    return actions;
  }

  if (state.stateId === "I-S2") {
    if (!state.currentRoom)
      throw new Error("Room Details requires currentRoom");
    return [
      ...ROOM_SECTION_IDS.map((section) =>
        d({
          id: state.expandedSections.includes(section)
            ? "I_CLOSE_SECTION"
            : "I_OPEN_SECTION",
          family: state.expandedSections.includes(section)
            ? "close_information"
            : "open_information",
          label: `${state.expandedSections.includes(section) ? "Close" : "Open"} ${section}`,
          target: section,
        }),
      ),
      ...roomActions(state, state.currentRoom, false),
      d({ id: "I_BACK_ROOMS", family: "navigate", label: "Back to rooms" }),
      d({
        id: "I_OPEN_SHORTLIST",
        family: "open_information",
        label: "Open shortlist",
      }),
      ...brief,
      ...globalActions(state),
    ];
  }

  if (state.stateId === "I-S4") {
    return [
      d({
        id: "I_CHANGE_PRIMARY",
        family: "reverse_commitment",
        label: "Change primary",
      }),
      ...(state.backupRoom
        ? [
            d({
              id: "I_CHANGE_BACKUP_MODE",
              family: "navigate",
              label: "Change backup",
            }),
            d({
              id: "I_REMOVE_BACKUP",
              family: "reverse_commitment",
              label: "Remove backup",
            }),
          ]
        : [
            d({
              id: "I_ADD_BACKUP_MODE",
              family: "navigate",
              label: "Add backup room (optional)",
            }),
          ]),
      d({
        id: "I_CONFIRM_RESERVATION",
        family: "commit_final",
        label: "Confirm reservation",
      }),
      ...brief,
      ...globalActions(state),
    ];
  }

  if (state.stateId === "I-S5") return globalActions(state);
  return [];
}
