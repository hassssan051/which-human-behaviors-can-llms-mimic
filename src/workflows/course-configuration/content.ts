import type { CheckFeedback, CourseConfigurationState } from "./state";

export const COURSE_TASK_BRIEF = "Prepare for and enroll in Project Boards Basics on Thursday at 14:00. Use the course site to make sure your Practice Board is ready for the workshop, then enroll. This is a simulation; no real enrollment will occur. When you are satisfied that the task is complete, use Finish workflow.";

export const COURSE_REQUIREMENTS = [
  { id: "course.requirement.view", label: "View", value: "Board" },
  { id: "course.requirement.group", label: "Group cards by", value: "Status" },
  { id: "course.requirement.completed", label: "Completed cards", value: "Hidden" },
  { id: "course.requirement.due_dates", label: "Due dates", value: "Shown" },
] as const;

export const COURSE_TOUR_STEPS = [
  { id: "course.tour.step.1", title: "View", body: "Changes how cards are displayed." },
  { id: "course.tour.step.2", title: "Group cards by", body: "Controls how cards are divided into groups." },
  { id: "course.tour.step.3", title: "Display settings", body: "Contains completed cards, due dates, card size, and labels." },
  { id: "course.tour.step.4", title: "Sort cards", body: "Changes the ordering of cards." },
  { id: "course.tour.step.5", title: "Check setup", body: "Checks whether the current Practice Board matches the workshop setup." },
  { id: "course.tour.step.6", title: "Return to workshop", body: "Returns without discarding configuration changes." },
] as const;

export const COURSE_INFORMATION_IDS = [
  "course.task_brief",
  "course.workshop.facts",
  "course.workshop.status.not_confirmed",
  "course.workshop.status.ready",
  "course.feedback.preparation_not_confirmed",
  ...COURSE_REQUIREMENTS.map((requirement) => requirement.id),
  "course.board.content",
  "course.control.view",
  "course.control.group",
  "course.control.display",
  "course.control.sort",
  "course.control.tour",
  "course.control.check",
  "course.control.return",
  "course.control.completed_cards",
  "course.control.due_dates",
  "course.control.card_size",
  "course.control.labels",
  ...COURSE_TOUR_STEPS.map((step) => step.id),
  "course.feedback.check.0",
  "course.feedback.check.1",
  "course.feedback.check.2",
  "course.feedback.check.3",
  "course.feedback.ready",
  "course.feedback.setup_changed",
  "course.enrollment.review",
  "course.enrollment.confirmed",
] as string[];

export function courseFeedbackInformationId(feedback: CheckFeedback): string | null {
  if (feedback.startsWith("not_ready_")) return `course.feedback.check.${feedback.slice(-1)}`;
  if (feedback === "ready") return "course.feedback.ready";
  if (feedback === "setup_changed") return "course.feedback.setup_changed";
  return null;
}

export function coursePreparationStatus(state: CourseConfigurationState) {
  return state.workspaceReady ? "Workspace ready" : "Not yet confirmed";
}
