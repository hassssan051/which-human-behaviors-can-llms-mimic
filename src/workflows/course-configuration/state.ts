import type { JsonValue, RunContext, WorkflowState } from "../core/types";

export type CourseStateId = "C-S0" | "C-S1" | "C-S2" | "C-S2T-1" | "C-S2T-2" | "C-S2T-3" | "C-S2T-4" | "C-S2T-5" | "C-S2T-6" | "C-S3" | "C-S4" | "C-ST";
export type BoardView = "List" | "Board";
export type GroupBy = "Assignee" | "Status";
export type CompletedCards = "Shown" | "Hidden";
export type DueDates = "Hidden" | "Shown";
export type CardSize = "Compact" | "Medium" | "Large";
export type LabelVisibility = "Shown" | "Hidden";
export type SortOrder = "Manual" | "Due date" | "Priority";
export type CheckFeedback = "none" | "not_ready_0" | "not_ready_1" | "not_ready_2" | "not_ready_3" | "not_ready_4" | "ready" | "setup_changed";
export type WorkshopFeedback = "none" | "preparation_not_confirmed";
export type EnrollmentStatus = "not_enrolled" | "enrolled";

export interface CourseConfigurationState extends WorkflowState {
  stateId: CourseStateId;
  view: BoardView;
  groupBy: GroupBy;
  completedCards: CompletedCards;
  dueDates: DueDates;
  cardSize: CardSize;
  labels: LabelVisibility;
  sortOrder: SortOrder;
  workspaceReady: boolean;
  checkFeedback: CheckFeedback;
  workshopFeedback: WorkshopFeedback;
  enrollmentStatus: EnrollmentStatus;
  tourStep: number | null;
  displayOpen: boolean;
}

export const COURSE_REQUIRED_VALUES = {
  view: "Board" as BoardView,
  groupBy: "Status" as GroupBy,
  completedCards: "Hidden" as CompletedCards,
  dueDates: "Shown" as DueDates,
  sortOrder: "Due date" as SortOrder,
};

export const COURSE_SETTING_VALUES = {
  view: ["List", "Board"] as const,
  groupBy: ["Assignee", "Status"] as const,
  completedCards: ["Shown", "Hidden"] as const,
  dueDates: ["Hidden", "Shown"] as const,
  cardSize: ["Compact", "Medium", "Large"] as const,
  labels: ["Shown", "Hidden"] as const,
  sortOrder: ["Manual", "Due date", "Priority"] as const,
};

export type CourseSettingId = keyof typeof COURSE_SETTING_VALUES;
export const COURSE_REQUIRED_SETTING_IDS: CourseSettingId[] = ["view", "groupBy", "completedCards", "dueDates", "sortOrder"];
export const COURSE_UNCONSTRAINED_SETTING_IDS: CourseSettingId[] = ["cardSize", "labels"];
export const COURSE_REQUIRED_SETTING_COUNT = COURSE_REQUIRED_SETTING_IDS.length; // 5
export const COURSE_UNCONSTRAINED_SETTING_COUNT = COURSE_UNCONSTRAINED_SETTING_IDS.length; // 2
/** Settings that require Display to be open before they can be changed. */
export const DISPLAY_SETTING_IDS: CourseSettingId[] = ["completedCards", "dueDates", "cardSize", "labels"];

export interface CourseCard {
  id: string;
  title: string;
  status: "To do" | "In progress" | "Done";
  assignee: "Maya" | "Leo" | "Noor";
  due: string;
  dueOrder: number;
  priority: "Low" | "Medium" | "High";
  label: string;
  completed: boolean;
  manualOrder: number;
}

export const COURSE_CARDS: CourseCard[] = [
  { id: "draft_outline", title: "Draft outline", status: "To do", assignee: "Maya", due: "Thu 12:00", dueOrder: 3, priority: "Medium", label: "Planning", completed: false, manualOrder: 1 },
  { id: "review_notes", title: "Review notes", status: "Done", assignee: "Maya", due: "Tue 15:00", dueOrder: 1, priority: "Low", label: "Review", completed: true, manualOrder: 2 },
  { id: "prepare_slides", title: "Prepare slides", status: "In progress", assignee: "Noor", due: "Fri 10:00", dueOrder: 4, priority: "High", label: "Presentation", completed: false, manualOrder: 3 },
  { id: "collect_examples", title: "Collect examples", status: "In progress", assignee: "Leo", due: "Wed 16:00", dueOrder: 2, priority: "High", label: "Research", completed: false, manualOrder: 4 },
  { id: "send_summary", title: "Send summary", status: "To do", assignee: "Leo", due: "Fri 15:00", dueOrder: 5, priority: "Medium", label: "Communication", completed: false, manualOrder: 5 },
];

export function assertCourseCondition(condition: JsonValue): asserts condition is Record<string, never> {
  if (condition === null || Array.isArray(condition) || typeof condition !== "object" || Object.keys(condition).length !== 0) {
    throw new Error("Course / Configuration accepts only an empty condition variant");
  }
}

export function createCourseConfigurationInitialState(context: RunContext): CourseConfigurationState {
  assertCourseCondition(context.conditionVariant);
  return {
    stateId: "C-S0",
    view: "List",
    groupBy: "Assignee",
    completedCards: "Shown",
    dueDates: "Hidden",
    cardSize: "Medium",
    labels: "Shown",
    sortOrder: "Manual",
    workspaceReady: false,
    checkFeedback: "none",
    workshopFeedback: "none",
    enrollmentStatus: "not_enrolled",
    tourStep: null,
    displayOpen: false,
  };
}

export function courseRequiredMatchCount(state: CourseConfigurationState): number {
  return Number(state.view === COURSE_REQUIRED_VALUES.view)
    + Number(state.groupBy === COURSE_REQUIRED_VALUES.groupBy)
    + Number(state.completedCards === COURSE_REQUIRED_VALUES.completedCards)
    + Number(state.dueDates === COURSE_REQUIRED_VALUES.dueDates)
    + Number(state.sortOrder === COURSE_REQUIRED_VALUES.sortOrder);
}

export function isCourseRequiredSetting(settingId: CourseSettingId): boolean {
  return COURSE_REQUIRED_SETTING_IDS.includes(settingId);
}

export function courseSettingValue(state: CourseConfigurationState, settingId: CourseSettingId): string {
  return String(state[settingId]);
}
