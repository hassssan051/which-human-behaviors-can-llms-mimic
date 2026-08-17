import type { ActionDescriptor, RunContext } from "../core/types";
import type { CourseConfigurationState, CourseSettingId } from "./state";
import { COURSE_SETTING_VALUES } from "./state";

export const COURSE_ACTION_IDS = [
  "C_BEGIN",
  "C_OPEN_BOARD",
  "C_RETURN_WORKSHOP",
  "C_DISPLAY_OPEN",
  "C_DISPLAY_CLOSE",
  "C_TOUR_START",
  "C_TOUR_NEXT",
  "C_TOUR_PREVIOUS",
  "C_TOUR_EXIT",
  "C_TOUR_FINISH",
  "C_CHANGE_VIEW",
  "C_CHANGE_GROUP_BY",
  "C_CHANGE_COMPLETED_CARDS",
  "C_CHANGE_DUE_DATES",
  "C_CHANGE_CARD_SIZE",
  "C_CHANGE_LABELS",
  "C_CHANGE_SORT_ORDER",
  "C_CHECK_SETUP",
  "C_ENROLL_ATTEMPT",
  "C_REVIEW_BACK",
  "C_CONFIRM_ENROLLMENT",
  "C_FINISH",
  "C_ABANDON",
] as const;

export type CourseActionId = (typeof COURSE_ACTION_IDS)[number];

export const COURSE_SETTING_ACTIONS: Record<CourseSettingId, CourseActionId> = {
  view: "C_CHANGE_VIEW",
  groupBy: "C_CHANGE_GROUP_BY",
  completedCards: "C_CHANGE_COMPLETED_CARDS",
  dueDates: "C_CHANGE_DUE_DATES",
  cardSize: "C_CHANGE_CARD_SIZE",
  labels: "C_CHANGE_LABELS",
  sortOrder: "C_CHANGE_SORT_ORDER",
};

function descriptor(input: Omit<ActionDescriptor, "existsInState" | "exposed" | "enabled"> & Partial<Pick<ActionDescriptor, "enabled">>): ActionDescriptor {
  return { ...input, existsInState: true, exposed: true, enabled: input.enabled ?? true };
}

function settingDescriptor(state: CourseConfigurationState, settingId: CourseSettingId, label: string): ActionDescriptor {
  return descriptor({
    id: COURSE_SETTING_ACTIONS[settingId],
    family: "change_value",
    label,
    target: settingId,
    payloadSchema: { allowedValues: [...COURSE_SETTING_VALUES[settingId]] },
  });
}

export function getCourseConfigurationActions(state: CourseConfigurationState, _context?: RunContext): ActionDescriptor[] {
  switch (state.stateId) {
    case "C-S0":
      return [descriptor({ id: "C_BEGIN", family: "navigate", label: "Begin" })];
    case "C-S1":
      return [
        descriptor({ id: "C_OPEN_BOARD", family: "navigate", label: "Open Practice Board" }),
        descriptor({ id: "C_ENROLL_ATTEMPT", family: "attempt_progression", label: "Enroll" }),
        descriptor({ id: "C_FINISH", family: "finish", label: "Finish workflow" }),
        descriptor({ id: "C_ABANDON", family: "abandon", label: "Cannot complete" }),
      ];
    case "C-S2": {
      const actions: ActionDescriptor[] = [
        settingDescriptor(state, "view", "Change View"),
        settingDescriptor(state, "groupBy", "Change Group cards by"),
        descriptor({ id: state.displayOpen ? "C_DISPLAY_CLOSE" : "C_DISPLAY_OPEN", family: state.displayOpen ? "close_information" : "open_information", label: state.displayOpen ? "Close Display" : "Open Display", target: "display" }),
        settingDescriptor(state, "sortOrder", "Change Sort cards"),
        descriptor({ id: "C_TOUR_START", family: "request_guidance", label: "Take quick tour" }),
        descriptor({ id: "C_CHECK_SETUP", family: "verify", label: "Check setup" }),
        descriptor({ id: "C_RETURN_WORKSHOP", family: "navigate", label: "Return to workshop" }),
        descriptor({ id: "C_FINISH", family: "finish", label: "Finish workflow" }),
        descriptor({ id: "C_ABANDON", family: "abandon", label: "Cannot complete" }),
      ];
      if (state.displayOpen) {
        actions.splice(2, 0,
          settingDescriptor(state, "completedCards", "Change Completed cards"),
          settingDescriptor(state, "dueDates", "Change Due dates"),
          settingDescriptor(state, "cardSize", "Change Card size"),
          settingDescriptor(state, "labels", "Change Show labels"),
        );
      }
      return actions;
    }
    case "C-S2T-1":
    case "C-S2T-2":
    case "C-S2T-3":
    case "C-S2T-4":
    case "C-S2T-5":
    case "C-S2T-6": {
      const step = state.tourStep ?? Number(state.stateId.slice(-1));
      return [
        ...(step > 1 ? [descriptor({ id: "C_TOUR_PREVIOUS", family: "progress_guidance", label: "Previous" })] : []),
        ...(step < 6 ? [descriptor({ id: "C_TOUR_NEXT", family: "progress_guidance", label: "Next" })] : []),
        descriptor({ id: "C_TOUR_EXIT", family: "navigate", label: "Exit tour" }),
        ...(step === 6 ? [descriptor({ id: "C_TOUR_FINISH", family: "navigate", label: "Finish tour" })] : []),
        descriptor({ id: "C_FINISH", family: "finish", label: "Finish workflow" }),
        descriptor({ id: "C_ABANDON", family: "abandon", label: "Cannot complete" }),
      ];
    }
    case "C-S3":
      return [
        descriptor({ id: "C_CONFIRM_ENROLLMENT", family: "commit_final", label: "Confirm enrollment" }),
        descriptor({ id: "C_REVIEW_BACK", family: "reverse_commitment", label: "Back" }),
        descriptor({ id: "C_FINISH", family: "finish", label: "Finish workflow" }),
        descriptor({ id: "C_ABANDON", family: "abandon", label: "Cannot complete" }),
      ];
    case "C-S4":
      return [descriptor({ id: "C_FINISH", family: "finish", label: "Finish workflow" })];
    case "C-ST":
      return [];
  }
}
