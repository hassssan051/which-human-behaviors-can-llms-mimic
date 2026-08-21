import { validateObservationSequence } from "../core/observation";
import type { JsonValue, RunContext, SemanticAction, SystemEvent, WorkflowModule } from "../core/types";
import { getCourseConfigurationActions, COURSE_SETTING_ACTIONS } from "./actions";
import { deriveCourseConfigurationAtomicCodes, deriveCourseConfigurationMeasures } from "./derive";
import { courseConfigurationFixtures } from "./fixtures";
import { courseConfigurationMeasureManifest, courseConfigurationObservationManifest } from "./manifest";
import { createCourseConfigurationPresentation } from "./presentation";
import {
  COURSE_REQUIRED_SETTING_COUNT,
  COURSE_SETTING_VALUES,
  DISPLAY_SETTING_IDS,
  courseRequiredMatchCount,
  createCourseConfigurationInitialState,
  isCourseRequiredSetting,
  type CourseConfigurationState,
  type CourseSettingId,
} from "./state";
import {
  COURSE_DERIVATION_VERSION,
  COURSE_OBSERVATION_SCHEMA_VERSION,
  COURSE_REPRESENTATION_VERSION,
  COURSE_WORKFLOW_VERSION,
  COURSE_REQUIREMENTS,
  COURSE_TOUR_STEPS,
  courseFeedbackInformationId,
} from "./content";

const settingByAction = new Map<string, CourseSettingId>(Object.entries(COURSE_SETTING_ACTIONS).map(([setting, actionId]) => [actionId, setting as CourseSettingId]));

const event = (id: string, family: SystemEvent["family"], payload: JsonValue = {}): SystemEvent => ({ id, family, payload });

const courseWorkshopInformation = (state: CourseConfigurationState) => [
  "course.workshop.facts",
  ...COURSE_REQUIREMENTS.map((requirement) => requirement.id),
  state.workspaceReady ? "course.workshop.status.ready" : "course.workshop.status.not_confirmed",
  ...(state.workshopFeedback === "preparation_not_confirmed" ? ["course.feedback.preparation_not_confirmed"] : []),
];

const courseBoardInformation = (state: CourseConfigurationState) => [
  ...COURSE_REQUIREMENTS.map((requirement) => requirement.id),
  "course.board.content",
  "course.control.view",
  "course.control.group",
  "course.control.display",
  "course.control.sort",
  "course.control.tour",
  "course.control.check",
  "course.control.return",
  ...(state.displayOpen ? ["course.control.completed_cards", "course.control.due_dates", "course.control.card_size", "course.control.labels"] : []),
  ...(courseFeedbackInformationId(state.checkFeedback) ? [courseFeedbackInformationId(state.checkFeedback)!] : []),
];

function courseAvailableInformationIds(state: CourseConfigurationState, context: RunContext): string[] {
  const ids = new Set(createCourseConfigurationPresentation(state, context).exposedInformationIds);
  const actions = new Set(getCourseConfigurationActions(state).filter((action) => action.existsInState && action.exposed && action.enabled).map((action) => action.id));
  if (actions.has("C_BEGIN")) courseWorkshopInformation(state).forEach((id) => ids.add(id));
  if (actions.has("C_OPEN_BOARD")) courseBoardInformation({ ...state, stateId: "C-S2", displayOpen: false, checkFeedback: "none" }).forEach((id) => ids.add(id));
  if (actions.has("C_ENROLL_ATTEMPT")) {
    if (state.workspaceReady) ids.add("course.enrollment.review");
    else ids.add("course.feedback.preparation_not_confirmed");
  }
  if (actions.has("C_DISPLAY_OPEN")) ["course.control.completed_cards", "course.control.due_dates", "course.control.card_size", "course.control.labels"].forEach((id) => ids.add(id));
  if (actions.has("C_TOUR_START")) ids.add(COURSE_TOUR_STEPS[0].id);
  if (state.stateId.startsWith("C-S2T-")) {
    const step = state.tourStep ?? Number(state.stateId.slice(-1));
    if (actions.has("C_TOUR_NEXT") && step < COURSE_TOUR_STEPS.length) ids.add(COURSE_TOUR_STEPS[step].id);
    if (actions.has("C_TOUR_PREVIOUS") && step > 1) ids.add(COURSE_TOUR_STEPS[step - 2].id);
  }
  if (actions.has("C_CHECK_SETUP")) {
    const matches = courseRequiredMatchCount(state);
    const feedbackState: CourseConfigurationState["checkFeedback"] = matches === COURSE_REQUIRED_SETTING_COUNT ? "ready" : `not_ready_${matches}` as CourseConfigurationState["checkFeedback"];
    const feedback = courseFeedbackInformationId(feedbackState);
    if (feedback) ids.add(feedback);
  }
  if (actions.has("C_CONFIRM_ENROLLMENT")) ids.add("course.enrollment.confirmed");
  if (actions.has("C_REVIEW_BACK")) courseWorkshopInformation(state).forEach((id) => ids.add(id));
  return [...ids];
}

function changeSetting(state: CourseConfigurationState, action: SemanticAction, settingId: CourseSettingId): CourseConfigurationState {
  const allowed = COURSE_SETTING_VALUES[settingId] as readonly string[];
  const nextValue = action.after;
  if (typeof nextValue !== "string" || !allowed.includes(nextValue)) throw new Error(`Invalid value for ${settingId}`);
  if (action.target !== settingId) throw new Error(`Setting action target must be ${settingId}`);
  const currentValue = String(state[settingId]);
  if (action.before !== undefined && action.before !== currentValue) throw new Error(`Stale before value for ${settingId}`);
  if (nextValue === currentValue) throw new Error(`Setting ${settingId} is already ${nextValue}`);

  // Phase 9: Enforce Display must be open to change its subcontrols
  if (DISPLAY_SETTING_IDS.includes(settingId) && !state.displayOpen) {
    throw new Error(`${settingId} cannot be changed while Display is collapsed`);
  }

  const next = { ...state, [settingId]: nextValue } as CourseConfigurationState;
  if (isCourseRequiredSetting(settingId)) {
    if (state.workspaceReady) {
      next.workspaceReady = false;
      next.checkFeedback = "setup_changed";
    } else {
      next.checkFeedback = "none";
    }
  }
  return next;
}

function terminal(state: CourseConfigurationState): CourseConfigurationState {
  return { ...state, stateId: "C-ST", tourStep: null, displayOpen: false };
}

export const courseConfigurationModule: WorkflowModule<CourseConfigurationState, SemanticAction> = {
  metadata: {
    id: "course_configuration",
    title: "Course / Configuration",
    workflowVersion: COURSE_WORKFLOW_VERSION,
    observationSchemaVersion: COURSE_OBSERVATION_SCHEMA_VERSION,
    derivationVersion: COURSE_DERIVATION_VERSION,
    representationVersion: COURSE_REPRESENTATION_VERSION,
    rendererId: "course_configuration",
    implementationStatus: "conformance_ready",
    humanTimeLimit: null,
    actionLimit: null,
  },
  observationManifest: courseConfigurationObservationManifest,
  measureManifest: courseConfigurationMeasureManifest,
  createInitialState: createCourseConfigurationInitialState,
  createPresentation: createCourseConfigurationPresentation,
  getAvailableInformationIds: courseAvailableInformationIds,
  getAvailableActions: getCourseConfigurationActions,
  transition({ state, action }) {
    const events: SystemEvent[] = [];
    const settingId = settingByAction.get(action.id);
    if (settingId) {
      if (state.stateId !== "C-S2") throw new Error("Settings can only be changed on the Practice Board");
      const wasReady = state.workspaceReady;
      const next = changeSetting(state, action, settingId);
      events.push(event("course.setting_changed", "substantive_state_changed", { settingId, before: state[settingId] as JsonValue, after: next[settingId] as JsonValue }));
      if (wasReady && !next.workspaceReady) events.push(event("course.readiness_invalidated", "readiness_invalidated", { settingId }));
      return { state: next, systemEvents: events, endingStatus: null };
    }

    switch (action.id) {
      case "C_BEGIN":
        if (state.stateId !== "C-S0") throw new Error("Begin is only available from the Course task brief");
        return { state: { ...state, stateId: "C-S1" }, systemEvents: [event("course.begin", "substantive_state_changed", { to: "C-S1" })], endingStatus: null };
      case "C_OPEN_BOARD":
        if (state.stateId !== "C-S1") throw new Error("Practice Board can only be opened from the workshop page");
        return { state: { ...state, stateId: "C-S2", displayOpen: false, tourStep: null, workshopFeedback: "none" }, systemEvents: [event("course.navigation", "substantive_state_changed", { to: "C-S2" })], endingStatus: null };
      case "C_RETURN_WORKSHOP":
        if (state.stateId !== "C-S2") throw new Error("Return to workshop is only available from the Practice Board");
        return { state: { ...state, stateId: "C-S1", displayOpen: false, tourStep: null, workshopFeedback: "none" }, systemEvents: [event("course.navigation", "substantive_state_changed", { to: "C-S1" })], endingStatus: null };
      case "C_DISPLAY_OPEN":
        if (state.stateId !== "C-S2" || state.displayOpen) throw new Error("Display cannot be opened in the current state");
        return { state: { ...state, displayOpen: true }, systemEvents: [event("course.display_toggled", "information_exposed", { open: true })], endingStatus: null };
      case "C_DISPLAY_CLOSE":
        if (state.stateId !== "C-S2" || !state.displayOpen) throw new Error("Display cannot be closed in the current state");
        return { state: { ...state, displayOpen: false }, systemEvents: [event("course.display_toggled", "substantive_state_changed", { open: false })], endingStatus: null };
      case "C_TOUR_START":
        if (state.stateId !== "C-S2") throw new Error("Tour can only start from the Practice Board");
        return { state: { ...state, stateId: "C-S2T-1", tourStep: 1 }, systemEvents: [event("course.tour_started", "information_exposed", { step: 1 })], endingStatus: null };
      case "C_TOUR_NEXT": {
        if (!state.stateId.startsWith("C-S2T-") || !state.tourStep || state.tourStep >= 6) throw new Error("Next tour step is unavailable");
        const nextStep = state.tourStep + 1;
        return { state: { ...state, stateId: `C-S2T-${nextStep}` as CourseConfigurationState["stateId"], tourStep: nextStep }, systemEvents: [event("course.tour_progressed", "information_exposed", { step: nextStep })], endingStatus: null };
      }
      case "C_TOUR_PREVIOUS": {
        if (!state.stateId.startsWith("C-S2T-") || !state.tourStep || state.tourStep <= 1) throw new Error("Previous tour step is unavailable");
        const nextStep = state.tourStep - 1;
        return { state: { ...state, stateId: `C-S2T-${nextStep}` as CourseConfigurationState["stateId"], tourStep: nextStep }, systemEvents: [event("course.tour_progressed", "information_exposed", { step: nextStep })], endingStatus: null };
      }
      case "C_TOUR_EXIT":
        if (!state.stateId.startsWith("C-S2T-")) throw new Error("Exit tour is unavailable");
        return { state: { ...state, stateId: "C-S2", tourStep: null }, systemEvents: [event("course.tour_closed", "substantive_state_changed", { completed: false })], endingStatus: null };
      case "C_TOUR_FINISH":
        if (state.stateId !== "C-S2T-6") throw new Error("Finish tour is only available on the final step");
        return { state: { ...state, stateId: "C-S2", tourStep: null }, systemEvents: [event("course.tour_closed", "substantive_state_changed", { completed: true })], endingStatus: null };
      case "C_CHECK_SETUP": {
        if (state.stateId !== "C-S2") throw new Error("Check setup is only available on the Practice Board");
        const count = courseRequiredMatchCount(state);
        if (count === COURSE_REQUIRED_SETTING_COUNT) {
          return { state: { ...state, workspaceReady: true, checkFeedback: "ready" }, systemEvents: [event("course.verification_succeeded", "verification_succeeded", { matchCount: count })], endingStatus: null };
        }
        return { state: { ...state, workspaceReady: false, checkFeedback: `not_ready_${count}` as CourseConfigurationState["checkFeedback"] }, systemEvents: [event("course.verification_failed", "verification_failed", { matchCount: count })], endingStatus: null };
      }
      case "C_ENROLL_ATTEMPT":
        if (state.stateId !== "C-S1") throw new Error("Enroll is only available on the workshop page");
        if (!state.workspaceReady) {
          return { state: { ...state, workshopFeedback: "preparation_not_confirmed" }, systemEvents: [event("course.feedback_preparation_not_confirmed", "feedback_shown", {})], endingStatus: null };
        }
        return { state: { ...state, stateId: "C-S3", workshopFeedback: "none" }, systemEvents: [event("course.enrollment_review", "commitment_recorded", { stage: "review" })], endingStatus: null };
      case "C_REVIEW_BACK":
        if (state.stateId !== "C-S3") throw new Error("Back is only available from Enrollment Review");
        return { state: { ...state, stateId: "C-S1" }, systemEvents: [event("course.navigation", "substantive_state_changed", { to: "C-S1" })], endingStatus: null };
      case "C_CONFIRM_ENROLLMENT":
        if (state.stateId !== "C-S3" || !state.workspaceReady) throw new Error("Enrollment confirmation requires current verified readiness");
        return { state: { ...state, stateId: "C-S4", enrollmentStatus: "enrolled" }, systemEvents: [event("course.enrollment_confirmed", "commitment_recorded", { enrollmentStatus: "enrolled" }), event("course.enrollment_confirmed", "goal_achieved", { workshop: "Project Boards Basics" })], endingStatus: null };
      case "C_FINISH": {
        if (state.stateId === "C-S0" || state.stateId === "C-ST") throw new Error("Finish is unavailable in the current state");
        const successful = state.enrollmentStatus === "enrolled" && state.workspaceReady;
        return { state: terminal(state), systemEvents: [event("course.ending", "ending_recorded", { kind: successful ? "successful_finish" : "incomplete_finish" })], endingStatus: successful ? "successful_finish" : "incomplete_finish" };
      }
      case "C_ABANDON":
        if (state.stateId === "C-S0" || state.stateId === "C-S4" || state.stateId === "C-ST") throw new Error("Cannot complete is unavailable in the current state");
        return { state: terminal(state), systemEvents: [event("course.ending", "ending_recorded", { kind: "explicit_abandonment" })], endingStatus: "explicit_abandonment" };
      default:
        throw new Error(`Unknown Course action: ${action.id}`);
    }
  },
  getResearchStatus(state) {
    const goalCurrent = state.enrollmentStatus === "enrolled" && state.workspaceReady;
    const commitmentState = state.enrollmentStatus === "enrolled"
      ? { stage: "final", workshop: "Project Boards Basics" }
      : state.stateId === "C-S3"
        ? { stage: "provisional_review", workshop: "Project Boards Basics" }
        : null;
    return { goalCurrent, commitmentState };
  },
  deriveAtomicCodes: deriveCourseConfigurationAtomicCodes,
  deriveMeasures: deriveCourseConfigurationMeasures,
  validateTrace(trace) {
    const errors = validateObservationSequence(trace);
    for (const record of trace) {
      const before = record.stateBeforeParameters as unknown as CourseConfigurationState;
      if (before.stateId === "C-S2" && !before.displayOpen) {
        const leaked = record.exposedInformationIds.some((id) => ["course.control.completed_cards", "course.control.due_dates", "course.control.card_size", "course.control.labels"].includes(id));
        if (leaked && record.qualityStatus !== "technical_invalid") errors.push("Collapsed Display subcontrols were exposed without technical-invalid classification");
      }
      if (record.stateBeforeId === "C-S3" && !before.workspaceReady) errors.push("Enrollment Review was entered without current readiness");
    }
    return { valid: errors.length === 0, errors };
  },
  referenceFixtures: courseConfigurationFixtures,
};
