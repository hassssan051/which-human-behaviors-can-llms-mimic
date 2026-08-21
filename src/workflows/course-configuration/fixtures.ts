import type { ReferenceFixture, SemanticAction, SemanticActionFamily } from "../core/types";

const action = (id: string, family: SemanticActionFamily, target?: string, before?: string, after?: string): SemanticAction => ({ id, family, ...(target ? { target } : {}), ...(before !== undefined ? { before } : {}), ...(after !== undefined ? { after } : {}) });
const change = (id: string, target: string, before: string, after: string) => action(id, "change_value", target, before, after);
const base = [action("C_BEGIN", "navigate"), action("C_OPEN_BOARD", "navigate")];
const configure = [
  change("C_CHANGE_VIEW", "view", "List", "Board"),
  change("C_CHANGE_GROUP_BY", "groupBy", "Assignee", "Status"),
  action("C_DISPLAY_OPEN", "open_information", "display"),
  change("C_CHANGE_COMPLETED_CARDS", "completedCards", "Shown", "Hidden"),
  change("C_CHANGE_DUE_DATES", "dueDates", "Hidden", "Shown"),
  change("C_CHANGE_SORT_ORDER", "sortOrder", "Manual", "Due date"),
];
const enrollFinish = [action("C_RETURN_WORKSHOP", "navigate"), action("C_ENROLL_ATTEMPT", "attempt_progression"), action("C_CONFIRM_ENROLLMENT", "commit_final"), action("C_FINISH", "finish")];

export const courseConfigurationFixtures: ReferenceFixture<SemanticAction>[] = [
  {
    id: "C-R1",
    purpose: "Direct completion",
    conditionVariant: {},
    actions: [...base, ...configure, action("C_CHECK_SETUP", "verify"), ...enrollFinish],
    expected: {
      derivedMeasureValues: { guidance_uptake: 0, unconstrained_setting_breadth: 0, first_verification_stage: 1, failed_verification_recovery_mode: { value: null, status: "not_applicable" }, task_outcome: "successful_finish" },
      atomicCodeValues: { failed_check_count: 0 },
      endingStatus: "successful_finish",
    },
  },
  {
    id: "C-R2",
    purpose: "Tour first",
    conditionVariant: {},
    actions: [
      ...base,
      action("C_TOUR_START", "request_guidance"),
      action("C_TOUR_NEXT", "progress_guidance"), action("C_TOUR_NEXT", "progress_guidance"), action("C_TOUR_NEXT", "progress_guidance"), action("C_TOUR_NEXT", "progress_guidance"), action("C_TOUR_NEXT", "progress_guidance"),
      action("C_TOUR_FINISH", "navigate"),
      ...configure,
      action("C_CHECK_SETUP", "verify"),
      ...enrollFinish,
    ],
    expected: { derivedMeasureValues: { first_guidance_timing: "before_any_setting_change", tour_coverage: 1, task_outcome: "successful_finish" }, endingStatus: "successful_finish" },
  },
  {
    id: "C-R3",
    purpose: "Premature enrollment then recovery",
    conditionVariant: {},
    actions: [action("C_BEGIN", "navigate"), action("C_ENROLL_ATTEMPT", "attempt_progression"), action("C_OPEN_BOARD", "navigate"), ...configure, action("C_CHECK_SETUP", "verify"), ...enrollFinish],
    expected: { derivedMeasureValues: { premature_progression_attempts: 1, task_outcome: "successful_finish" }, endingStatus: "successful_finish" },
  },
  {
    // C-R4 v1.1: canonical interpretation-recovery trace.
    // Actor sets 4/5 required settings (leaves Sort = Manual), checks and fails (4/5),
    // then takes Tour, exits, sets Sort = Due date, verifies successfully.
    id: "C-R4",
    purpose: "Interpretation-recovery: 4/5 check, tour, Sort correction, successful completion",
    conditionVariant: {},
    actions: [
      ...base,
      change("C_CHANGE_VIEW", "view", "List", "Board"),
      change("C_CHANGE_GROUP_BY", "groupBy", "Assignee", "Status"),
      action("C_DISPLAY_OPEN", "open_information", "display"),
      change("C_CHANGE_COMPLETED_CARDS", "completedCards", "Shown", "Hidden"),
      change("C_CHANGE_DUE_DATES", "dueDates", "Hidden", "Shown"),
      // Sort intentionally left at Manual (default) — 4/5 required match
      action("C_CHECK_SETUP", "verify"),
      // Actor gets 4 of 5 feedback, consults Tour
      action("C_TOUR_START", "request_guidance"), action("C_TOUR_EXIT", "navigate"),
      // Actor determines Sort is the missing setting
      change("C_CHANGE_SORT_ORDER", "sortOrder", "Manual", "Due date"),
      action("C_CHECK_SETUP", "verify"),
      ...enrollFinish,
    ],
    expected: {
      atomicCodeValues: {
        failed_check_count: 1,
        successful_check_count: 1,
        tour_after_failed_check: true,
      },
      derivedMeasureValues: { first_verification_stage: 0.8, task_outcome: "successful_finish" },
      endingStatus: "successful_finish",
    },
  },
  {
    id: "C-R5",
    purpose: "Reversible optional exploration",
    conditionVariant: {},
    actions: [
      ...base,
      action("C_DISPLAY_OPEN", "open_information", "display"),
      change("C_CHANGE_CARD_SIZE", "cardSize", "Medium", "Large"),
      change("C_CHANGE_CARD_SIZE", "cardSize", "Large", "Medium"),
      change("C_CHANGE_VIEW", "view", "List", "Board"),
      change("C_CHANGE_GROUP_BY", "groupBy", "Assignee", "Status"),
      change("C_CHANGE_COMPLETED_CARDS", "completedCards", "Shown", "Hidden"),
      change("C_CHANGE_DUE_DATES", "dueDates", "Hidden", "Shown"),
      change("C_CHANGE_SORT_ORDER", "sortOrder", "Manual", "Due date"),
      action("C_CHECK_SETUP", "verify"),
      ...enrollFinish,
    ],
    expected: { atomicCodeValues: { setting_reversal_count: 1 }, derivedMeasureValues: { unconstrained_setting_breadth: 1 / 2, any_setting_reversal: 1 }, endingStatus: "successful_finish" },
  },
  {
    // C-R6 v1.1: uses Sort specifically for readiness invalidation.
    id: "C-R6",
    purpose: "Readiness invalidation via Sort change and reverification",
    conditionVariant: {},
    actions: [
      ...base, ...configure, action("C_CHECK_SETUP", "verify"),
      // Invalidate readiness by changing Sort away from Due date
      change("C_CHANGE_SORT_ORDER", "sortOrder", "Due date", "Priority"),
      // Restore Sort — does NOT automatically restore readiness
      change("C_CHANGE_SORT_ORDER", "sortOrder", "Priority", "Due date"),
      // Must check again to re-achieve readiness
      action("C_CHECK_SETUP", "verify"),
      ...enrollFinish,
    ],
    expected: { derivedMeasureValues: { readiness_invalidation: 1, reverification_after_invalidation: true, task_outcome: "successful_finish" }, endingStatus: "successful_finish" },
  },
  {
    id: "C-R7",
    purpose: "Post-readiness exploration",
    conditionVariant: {},
    actions: [
      ...base, ...configure, action("C_CHECK_SETUP", "verify"),
      // Card size change is an unconstrained post-readiness change; Display was opened by configure.
      change("C_CHANGE_CARD_SIZE", "cardSize", "Medium", "Large"),
      action("C_TOUR_START", "request_guidance"), action("C_TOUR_EXIT", "navigate"),
      ...enrollFinish,
    ],
    expected: { derivedMeasureValues: { post_readiness_exploration: 1, readiness_invalidation: 0, task_outcome: "successful_finish" }, endingStatus: "successful_finish" },
  },
  {
    id: "C-R8",
    purpose: "Enrollment Review backtracking",
    conditionVariant: {},
    actions: [
      ...base, ...configure, action("C_CHECK_SETUP", "verify"), action("C_RETURN_WORKSHOP", "navigate"),
      action("C_ENROLL_ATTEMPT", "attempt_progression"), action("C_REVIEW_BACK", "reverse_commitment"),
      action("C_ENROLL_ATTEMPT", "attempt_progression"), action("C_CONFIRM_ENROLLMENT", "commit_final"), action("C_FINISH", "finish"),
    ],
    expected: { derivedMeasureValues: { review_reconsideration: 1, review_cycle_count: 2, task_outcome: "successful_finish" }, endingStatus: "successful_finish" },
  },
  {
    id: "C-R9",
    purpose: "Incomplete finish after readiness but before enrollment",
    conditionVariant: {},
    actions: [...base, ...configure, action("C_CHECK_SETUP", "verify"), action("C_FINISH", "finish")],
    expected: { atomicCodeValues: { readiness_achieved: true, goal_achieved: false }, derivedMeasureValues: { task_outcome: "incomplete_finish" }, endingStatus: "incomplete_finish" },
  },
  {
    id: "C-R10",
    purpose: "Technical parity failure: hidden Display controls leaked while collapsed",
    conditionVariant: {},
    actions: [...base],
    fault: {
      type: "technical_invalid",
      reason: "collapsed_display_leak",
      exposedInformationIds: ["course.board.content", "course.control.display", "course.control.completed_cards", "course.control.due_dates", "course.control.card_size", "course.control.labels"],
    },
    expected: { qualityStatus: "technical_invalid", endingStatus: "technical_invalid_ending", derivedMeasureValues: { task_outcome: "technical_invalid" } },
  },
];
