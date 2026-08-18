import type { JsonValue, Presentation, RunContext } from "../core/types";
import { getCourseConfigurationActions } from "./actions";
import {
  COURSE_INFORMATION_IDS,
  COURSE_REQUIREMENTS,
  COURSE_TASK_BRIEF,
  COURSE_TOUR_STEPS,
  courseFeedbackInformationId,
  coursePreparationStatus,
} from "./content";
import {
  COURSE_CARDS,
  type CourseCard,
  type CourseConfigurationState,
} from "./state";

function visibleCards(state: CourseConfigurationState): CourseCard[] {
  let cards =
    state.completedCards === "Hidden"
      ? COURSE_CARDS.filter((card) => !card.completed)
      : [...COURSE_CARDS];
  if (state.sortOrder === "Due date")
    cards = [...cards].sort((a, b) => a.dueOrder - b.dueOrder);
  if (state.sortOrder === "Priority") {
    const priority = { High: 0, Medium: 1, Low: 2 } as const;
    cards = [...cards].sort(
      (a, b) =>
        priority[a.priority] - priority[b.priority] || a.dueOrder - b.dueOrder,
    );
  }
  return cards;
}

function boardGroups(state: CourseConfigurationState): JsonValue {
  const cards = visibleCards(state);
  const keys =
    state.groupBy === "Status"
      ? ["To do", "In progress", "Done"]
      : ["Maya", "Leo", "Noor"];
  return keys.map((key) => ({
    key,
    cards: cards
      .filter((card) =>
        state.groupBy === "Status"
          ? card.status === key
          : card.assignee === key,
      )
      .map((card) => ({
        id: card.id,
        title: card.title,
        status: card.status,
        assignee: card.assignee,
        priority: card.priority,
        ...(state.dueDates === "Shown" ? { due: card.due } : {}),
        ...(state.labels === "Shown" ? { label: card.label } : {}),
        completed: card.completed,
      })),
  }));
}

function exposed(state: CourseConfigurationState): string[] {
  if (state.stateId === "C-S0") return ["course.task_brief"];
  if (state.stateId === "C-S1") {
    return [
      "course.workshop.facts",
      ...COURSE_REQUIREMENTS.map((requirement) => requirement.id),
      state.workspaceReady
        ? "course.workshop.status.ready"
        : "course.workshop.status.not_confirmed",
      ...(state.workshopFeedback === "preparation_not_confirmed"
        ? ["course.feedback.preparation_not_confirmed"]
        : []),
    ];
  }
  if (state.stateId === "C-S2") {
    const feedbackId = courseFeedbackInformationId(state.checkFeedback);
    return [
      ...COURSE_REQUIREMENTS.map((requirement) => requirement.id),
      "course.board.content",
      "course.control.view",
      "course.control.group",
      "course.control.display",
      "course.control.sort",
      "course.control.tour",
      "course.control.check",
      "course.control.return",
      ...(state.displayOpen
        ? [
            "course.control.completed_cards",
            "course.control.due_dates",
            "course.control.card_size",
            "course.control.labels",
          ]
        : []),
      ...(feedbackId ? [feedbackId] : []),
    ];
  }
  if (state.stateId.startsWith("C-S2T-")) {
    const step = state.tourStep ?? Number(state.stateId.slice(-1));
    return [
      ...COURSE_REQUIREMENTS.map((requirement) => requirement.id),
      "course.board.content",
      COURSE_TOUR_STEPS[step - 1].id,
    ];
  }
  if (state.stateId === "C-S3") return ["course.enrollment.review"];
  if (state.stateId === "C-S4") return ["course.enrollment.confirmed"];
  return [];
}

export interface CourseViewModel {
  screen:
    | "brief"
    | "workshop"
    | "board"
    | "tour"
    | "review"
    | "confirmed"
    | "terminal";
  taskBrief?: string;
  workshop?: {
    name: string;
    time: string;
    format: string;
    availability: string;
    description: string;
    status: string;
    requirements: Array<{ label: string; value: string }>;
  };
  board?: {
    requirements: Array<{ label: string; value: string }>;
    view: string;
    groupBy: string;
    displayOpen: boolean;
    completedCards?: string;
    dueDates?: string;
    cardSize?: string;
    labels?: string;
    sortOrder: string;
    groups: JsonValue;
    checkFeedback: string;
  };
  tour?: { step: number; total: 6; title: string; body: string };
  feedback?: { title: string; body: string };
  review?: { name: string; time: string; format: string; preparation: string };
  confirmed?: { title: string; name: string; time: string };
}

function viewModel(state: CourseConfigurationState): CourseViewModel {
  if (state.stateId === "C-S0")
    return { screen: "brief", taskBrief: COURSE_TASK_BRIEF };
  if (state.stateId === "C-S1") {
    return {
      screen: "workshop",
      workshop: {
        name: "Project Boards Basics",
        time: "Thursday, 14:00",
        format: "Online",
        availability: "Seats available",
        description: "A practical workshop using a shared Practice Board.",
        status: coursePreparationStatus(state),
        requirements: COURSE_REQUIREMENTS.map(({ label, value }) => ({
          label,
          value,
        })),
      },
      ...(state.workshopFeedback === "preparation_not_confirmed"
        ? {
            feedback: {
              title: "Preparation not confirmed",
              body: "Your Practice Board setup has not been confirmed yet. Return to the Practice Board and use Check setup before enrolling.",
            },
          }
        : {}),
    };
  }
  if (state.stateId === "C-S2") {
    let feedback: CourseViewModel["feedback"];
    if (state.checkFeedback.startsWith("not_ready_"))
      feedback = {
        title: "Setup not ready yet",
        body: `${state.checkFeedback.slice(-1)} of 4 workshop settings currently match.`,
      };
    if (state.checkFeedback === "ready")
      feedback = {
        title: "Workspace ready",
        body: "Your Practice Board matches the workshop setup.",
      };
    if (state.checkFeedback === "setup_changed")
      feedback = {
        title: "Setup changed",
        body: "Check the Practice Board again before enrolling.",
      };
    return {
      screen: "board",
      board: {
        requirements: COURSE_REQUIREMENTS.map(({ label, value }) => ({
          label,
          value,
        })),
        view: state.view,
        groupBy: state.groupBy,
        displayOpen: state.displayOpen,
        ...(state.displayOpen
          ? {
              completedCards: state.completedCards,
              dueDates: state.dueDates,
              cardSize: state.cardSize,
              labels: state.labels,
            }
          : {}),
        sortOrder: state.sortOrder,
        groups: boardGroups(state),
        checkFeedback: state.checkFeedback,
      },
      ...(feedback ? { feedback } : {}),
    };
  }
  if (state.stateId.startsWith("C-S2T-")) {
    const step = state.tourStep ?? Number(state.stateId.slice(-1));
    const content = COURSE_TOUR_STEPS[step - 1];
    return {
      screen: "tour",
      board: {
        requirements: COURSE_REQUIREMENTS.map(({ label, value }) => ({
          label,
          value,
        })),
        view: state.view,
        groupBy: state.groupBy,
        displayOpen: false,
        sortOrder: state.sortOrder,
        groups: boardGroups(state),
        checkFeedback: state.checkFeedback,
      },
      tour: { step, total: 6, title: content.title, body: content.body },
    };
  }
  if (state.stateId === "C-S3")
    return {
      screen: "review",
      review: {
        name: "Project Boards Basics",
        time: "Thursday, 14:00",
        format: "Online",
        preparation: "Workspace ready",
      },
    };
  if (state.stateId === "C-S4")
    return {
      screen: "confirmed",
      confirmed: {
        title: "You're enrolled",
        name: "Project Boards Basics",
        time: "Thursday, 14:00",
      },
    };
  return { screen: "terminal" };
}

export function createCourseConfigurationPresentation(
  state: CourseConfigurationState,
  context: RunContext,
): Presentation {
  const exposureIds = exposed(state);
  const unknown = exposureIds.find(
    (id) => !COURSE_INFORMATION_IDS.includes(id),
  );
  if (unknown) throw new Error(`Unknown Course information ID: ${unknown}`);
  return {
    id: context.presentationId,
    workflowId: "course_configuration",
    workflowVersion: "course-configuration-1.0.0",
    observationSchemaVersion: "three-workflow-observation-1",
    representationVersion: "course-view-1.0.0",
    stateId: state.stateId,
    stateParameters: state,
    conditionVariant: context.conditionVariant,
    displayOrder: [],
    exposedInformationIds: exposureIds,
    actions: getCourseConfigurationActions(state, context),
    viewModel: viewModel(state) as unknown as JsonValue,
  };
}
