import type { JsonValue, Presentation, RunContext } from "../core/types";
import { getCourseConfigurationActions } from "./actions";
import {
  COURSE_INFORMATION_IDS,
  COURSE_REQUIREMENTS,
  COURSE_TASK_BRIEF,
  COURSE_TOUR_STEPS,
  COURSE_OBSERVATION_SCHEMA_VERSION,
  COURSE_REPRESENTATION_VERSION,
  COURSE_WORKFLOW_VERSION,
  courseFeedbackInformationId,
  coursePreparationStatus,
} from "./content";
import {
  COURSE_CARDS,
  COURSE_REQUIRED_SETTING_COUNT,
  type CourseCard,
  type CourseConfigurationState,
} from "./state";

function visibleCards(state: CourseConfigurationState): CourseCard[] {
  let cards =
    state.completedCards === "Hidden"
      ? COURSE_CARDS.filter((card) => !card.completed)
      : [...COURSE_CARDS];

  if (state.sortOrder === "Manual") {
    cards = [...cards].sort((a, b) => a.manualOrder - b.manualOrder);
  }
  if (state.sortOrder === "Due date") {
    cards = [...cards].sort((a, b) => a.dueOrder - b.dueOrder || a.manualOrder - b.manualOrder);
  }
  if (state.sortOrder === "Priority") {
    const priority = { High: 0, Medium: 1, Low: 2 } as const;
    cards = [...cards].sort(
      (a, b) =>
        priority[a.priority] - priority[b.priority] || a.manualOrder - b.manualOrder,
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

/** The five outcome-based requirement items exposed in the view model (no literal mapping). */
function requirementItems() {
  return COURSE_REQUIREMENTS.map(({ text, emphasis }) => ({ text, emphasis }));
}

function boardViewModel(
  state: CourseConfigurationState,
): NonNullable<CourseViewModel["board"]> {
  return {
    requirements: requirementItems(),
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
  };
}

function boardFeedback(
  state: CourseConfigurationState,
): CourseViewModel["feedback"] {
  if (state.checkFeedback.startsWith("not_ready_")) {
    const count = Number(state.checkFeedback.slice(-1));
    return {
      title: "Setup not ready yet",
      body: `${count} of ${COURSE_REQUIRED_SETTING_COUNT} workshop settings currently match.`,
    };
  }
  if (state.checkFeedback === "ready") {
    return {
      title: "Workspace ready",
      body: "Your Practice Board matches the workshop setup.",
    };
  }
  if (state.checkFeedback === "setup_changed") {
    return {
      title: "Setup changed",
      body: "Check the Practice Board again before enrolling.",
    };
  }
  return undefined;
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
    /** v1.1: outcome-based requirement statements, never reveals literal setting mappings */
    requirements: Array<{ text: string; emphasis: string }>;
  };
  board?: {
    /** v1.1: outcome-based requirement statements */
    requirements: Array<{ text: string; emphasis: string }>;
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
        requirements: requirementItems(),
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
    const feedback = boardFeedback(state);
    return {
      screen: "board",
      board: boardViewModel(state),
      ...(feedback ? { feedback } : {}),
    };
  }
  if (state.stateId.startsWith("C-S2T-")) {
    const step = state.tourStep ?? Number(state.stateId.slice(-1));
    const content = COURSE_TOUR_STEPS[step - 1];
    const feedback = boardFeedback(state);
    return {
      screen: "tour",
      board: boardViewModel(state),
      tour: { step, total: 6, title: content.title, body: content.body },
      ...(feedback ? { feedback } : {}),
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
    workflowVersion: COURSE_WORKFLOW_VERSION,
    observationSchemaVersion: COURSE_OBSERVATION_SCHEMA_VERSION,
    representationVersion: COURSE_REPRESENTATION_VERSION,
    stateId: state.stateId,
    stateParameters: state,
    conditionVariant: context.conditionVariant,
    displayOrder: [],
    exposedInformationIds: exposureIds,
    actions: getCourseConfigurationActions(state),
    viewModel: viewModel(state) as unknown as JsonValue,
  };
}
