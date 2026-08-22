import type { AtomicCode, DerivedMeasure, MeasureValueStatus, ObservationRecord } from "../core/types";
import { unavailableMeasure } from "../core/measures";
import { COURSE_REQUIRED_SETTING_IDS, COURSE_REQUIRED_SETTING_COUNT, COURSE_UNCONSTRAINED_SETTING_IDS, COURSE_UNCONSTRAINED_SETTING_COUNT, courseRequiredMatchCount, type CourseConfigurationState, type CourseSettingId } from "./state";

const actionRecords = (trace: ObservationRecord[]) => trace.filter((record) => record.actorAction !== null);
const indices = (records: ObservationRecord[]) => records.map((record) => record.observationIndex);
const actorId = (record: ObservationRecord) => record.actorAction?.id ?? null;
const beforeState = (record: ObservationRecord) => record.stateBeforeParameters as unknown as CourseConfigurationState;
const afterState = (record: ObservationRecord) => record.stateAfterParameters as unknown as CourseConfigurationState;
const isSettingChange = (record: ObservationRecord) => actorId(record)?.startsWith("C_CHANGE_") ?? false;
const settingTarget = (record: ObservationRecord) => record.actorAction?.target as CourseSettingId | undefined;
const isAdministrativeCensor = (trace: ObservationRecord[]) => ["administrative_action_limit", "human_time_limit"].includes(trace.at(-1)?.endingStatus ?? "");
const isTechnicalInvalid = (trace: ObservationRecord[]) => trace.some((record) => record.qualityStatus === "technical_invalid");
const hasMissingCriticalEvidence = (trace: ObservationRecord[]) => trace.some((record) => record.qualityStatus === "missing_critical_evidence");

function code(id: string, value: AtomicCode["value"], evidenceObservationIndexes: number[] = [], status: MeasureValueStatus = "valid"): AtomicCode {
  return { id, value: status === "valid" ? value : null, status, evidenceObservationIndexes };
}

function naCode(id: string, evidence: number[] = []): AtomicCode { return code(id, null, evidence, "not_applicable"); }
function censoredCode(id: string, evidence: number[] = []): AtomicCode { return code(id, null, evidence, "censored"); }

function settingReversalAnalysis(trace: ObservationRecord[]) {
  const records = actionRecords(trace).filter(isSettingChange);
  const initial = (trace[0]?.stateBeforeParameters ?? {}) as unknown as CourseConfigurationState;
  const settingIds: CourseSettingId[] = ["view", "groupBy", "completedCards", "dueDates", "cardSize", "labels", "sortOrder"];
  const history = new Map<CourseSettingId, Set<string>>(settingIds.map((id) => [id, new Set([String(initial[id])])]));
  const reversedTargets = new Set<CourseSettingId>();
  let reversalCount = 0;
  let requiredReversalCount = 0;
  const evidence: number[] = [];
  for (const record of records) {
    const target = settingTarget(record);
    if (!target) continue;
    const next = String(record.actorAction?.after ?? afterState(record)[target]);
    const seen = history.get(target) ?? new Set<string>();
    if (seen.has(next)) {
      reversalCount += 1;
      reversedTargets.add(target);
      evidence.push(record.observationIndex);
      if (COURSE_REQUIRED_SETTING_IDS.includes(target)) requiredReversalCount += 1;
    }
    seen.add(next);
    history.set(target, seen);
  }
  return { reversalCount, requiredReversalCount, reversedTargets, evidence };
}

function firstFailedCheckRecord(trace: ObservationRecord[]) {
  return actionRecords(trace).find((record) => actorId(record) === "C_CHECK_SETUP" && courseRequiredMatchCount(beforeState(record)) < COURSE_REQUIRED_SETTING_COUNT);
}

function firstSuccessfulCheckRecord(trace: ObservationRecord[]) {
  return actionRecords(trace).find((record) => actorId(record) === "C_CHECK_SETUP" && courseRequiredMatchCount(beforeState(record)) === COURSE_REQUIRED_SETTING_COUNT);
}

export function deriveCourseConfigurationAtomicCodes(trace: ObservationRecord[]): AtomicCode[] {
  const actions = actionRecords(trace);
  const boardEntries = trace.filter((record) => record.stateAfterId === "C-S2" && ["C-S1", "C-S2T-1", "C-S2T-2", "C-S2T-3", "C-S2T-4", "C-S2T-5", "C-S2T-6"].includes(record.stateBeforeId));
  const boardEntered = trace.some((record) => record.stateBeforeId === "C-S2" || record.stateAfterId === "C-S2" || record.stateBeforeId.startsWith("C-S2T-") || record.stateAfterId.startsWith("C-S2T-"));
  const tours = actions.filter((record) => actorId(record) === "C_TOUR_START");
  const settingChanges = actions.filter(isSettingChange);
  const changedTargets = new Set(settingChanges.map(settingTarget).filter(Boolean) as CourseSettingId[]);
  const checkRecords = actions.filter((record) => actorId(record) === "C_CHECK_SETUP");
  const failedChecks = checkRecords.filter((record) => courseRequiredMatchCount(beforeState(record)) < COURSE_REQUIRED_SETTING_COUNT);
  const successfulChecks = checkRecords.filter((record) => courseRequiredMatchCount(beforeState(record)) === COURSE_REQUIRED_SETTING_COUNT);
  const firstChange = settingChanges[0];
  const firstCheck = checkRecords[0];
  const firstFailed = failedChecks[0];
  const reversal = settingReversalAnalysis(trace);
  const invalidationRecords = trace.filter((record) => record.systemEvents.some((event) => event.id === "course.readiness_invalidated"));
  const premature = actions.filter((record) => actorId(record) === "C_ENROLL_ATTEMPT" && !beforeState(record).workspaceReady);
  const reviewEntries = actions.filter((record) => actorId(record) === "C_ENROLL_ATTEMPT" && record.stateAfterId === "C-S3");
  const reviewBacks = actions.filter((record) => actorId(record) === "C_REVIEW_BACK");
  const tourStepIds = new Set(trace.flatMap((record) => record.exposedInformationIds.filter((id) => id.startsWith("course.tour.step."))));

  let tourAfterFailed: AtomicCode;
  if (!firstFailed) tourAfterFailed = naCode("tour_after_failed_check");
  else {
    const after = actions.filter((record) => record.observationIndex > firstFailed.observationIndex);
    const cutoff = after.find((record) => (actorId(record) === "C_CHECK_SETUP" && courseRequiredMatchCount(beforeState(record)) === COURSE_REQUIRED_SETTING_COUNT) || record.endingStatus !== null);
    const window = after.filter((record) => !cutoff || record.observationIndex <= cutoff.observationIndex);
    const used = window.find((record) => actorId(record) === "C_TOUR_START");
    if (!used && isAdministrativeCensor(trace) && (!cutoff || cutoff.endingStatus)) tourAfterFailed = censoredCode("tour_after_failed_check", [firstFailed.observationIndex]);
    else tourAfterFailed = code("tour_after_failed_check", Boolean(used), used ? [firstFailed.observationIndex, used.observationIndex] : [firstFailed.observationIndex]);
  }

  let configAfterFailed: AtomicCode;
  if (!firstFailed) configAfterFailed = naCode("configuration_changed_after_failed_check");
  else {
    const after = actions.filter((record) => record.observationIndex > firstFailed.observationIndex);
    const cutoff = after.find((record) => actorId(record) === "C_CHECK_SETUP" || record.endingStatus !== null);
    const window = after.filter((record) => !cutoff || record.observationIndex <= cutoff.observationIndex);
    const changed = window.find(isSettingChange);
    if (!changed && isAdministrativeCensor(trace) && cutoff?.endingStatus) configAfterFailed = censoredCode("configuration_changed_after_failed_check", [firstFailed.observationIndex]);
    else configAfterFailed = code("configuration_changed_after_failed_check", Boolean(changed), changed ? [firstFailed.observationIndex, changed.observationIndex] : [firstFailed.observationIndex]);
  }

  let reverified: AtomicCode;
  const firstInvalidation = invalidationRecords[0];
  if (!firstInvalidation) reverified = naCode("reverified_after_invalidation");
  else {
    const laterSuccess = successfulChecks.find((record) => record.observationIndex > firstInvalidation.observationIndex);
    if (!laterSuccess && isAdministrativeCensor(trace)) reverified = censoredCode("reverified_after_invalidation", [firstInvalidation.observationIndex]);
    else reverified = code("reverified_after_invalidation", Boolean(laterSuccess), laterSuccess ? [firstInvalidation.observationIndex, laterSuccess.observationIndex] : [firstInvalidation.observationIndex]);
  }

  const output: AtomicCode[] = [
    code("board_entered", boardEntered, indices(boardEntries)),
    boardEntered ? code("tour_started", tours.length > 0, indices(tours)) : naCode("tour_started"),
    boardEntered ? code("tour_start_count", tours.length, indices(tours)) : naCode("tour_start_count"),
    boardEntered ? code("unique_tour_steps_exposed", tourStepIds.size, trace.filter((record) => record.exposedInformationIds.some((id) => id.startsWith("course.tour.step."))).map((record) => record.observationIndex)) : naCode("unique_tour_steps_exposed"),
    boardEntered ? code("tour_completed_once", actions.some((record) => actorId(record) === "C_TOUR_FINISH"), indices(actions.filter((record) => actorId(record) === "C_TOUR_FINISH"))) : naCode("tour_completed_once"),
    firstChange ? code("tour_before_first_setting_change", tours.some((record) => record.observationIndex < firstChange.observationIndex), [firstChange.observationIndex, ...indices(tours.filter((record) => record.observationIndex < firstChange.observationIndex))]) : naCode("tour_before_first_setting_change"),
    firstChange ? code("tour_after_first_setting_change", tours.some((record) => record.observationIndex > firstChange.observationIndex), [firstChange.observationIndex, ...indices(tours.filter((record) => record.observationIndex > firstChange.observationIndex))]) : naCode("tour_after_first_setting_change"),
    boardEntered ? code("display_opened", actions.some((record) => actorId(record) === "C_DISPLAY_OPEN"), indices(actions.filter((record) => actorId(record) === "C_DISPLAY_OPEN"))) : naCode("display_opened"),
    boardEntered ? code("setting_change_count", settingChanges.length, indices(settingChanges)) : naCode("setting_change_count"),
    boardEntered ? code("unique_settings_changed", changedTargets.size, indices(settingChanges)) : naCode("unique_settings_changed"),
    boardEntered ? code("unique_required_settings_changed", [...changedTargets].filter((target) => COURSE_REQUIRED_SETTING_IDS.includes(target)).length, indices(settingChanges)) : naCode("unique_required_settings_changed"),
    boardEntered ? code("unique_unconstrained_settings_changed", [...changedTargets].filter((target) => COURSE_UNCONSTRAINED_SETTING_IDS.includes(target)).length, indices(settingChanges)) : naCode("unique_unconstrained_settings_changed"),
    boardEntered ? code("setting_reversal_count", reversal.reversalCount, reversal.evidence) : naCode("setting_reversal_count"),
    boardEntered ? code("required_setting_reversal_count", reversal.requiredReversalCount, reversal.evidence) : naCode("required_setting_reversal_count"),
    boardEntered ? code("check_count", checkRecords.length, indices(checkRecords)) : naCode("check_count"),
    firstCheck ? code("first_check_match_count", courseRequiredMatchCount(beforeState(firstCheck)), [firstCheck.observationIndex]) : naCode("first_check_match_count"),
    boardEntered ? code("failed_check_count", failedChecks.length, indices(failedChecks)) : naCode("failed_check_count"),
    boardEntered ? code("successful_check_count", successfulChecks.length, indices(successfulChecks)) : naCode("successful_check_count"),
    boardEntered ? code("readiness_achieved", successfulChecks.length > 0, indices(successfulChecks)) : naCode("readiness_achieved"),
    tourAfterFailed,
    configAfterFailed,
    boardEntered ? code("readiness_invalidation_count", invalidationRecords.length, indices(invalidationRecords)) : naCode("readiness_invalidation_count"),
    reverified,
    code("premature_enrollment_count", premature.length, indices(premature)),
    code("review_entered", reviewEntries.length > 0, indices(reviewEntries)),
    reviewEntries.length ? code("review_back_count", reviewBacks.length, indices(reviewBacks)) : naCode("review_back_count"),
    code("enrollment_confirmed", actions.some((record) => actorId(record) === "C_CONFIRM_ENROLLMENT"), indices(actions.filter((record) => actorId(record) === "C_CONFIRM_ENROLLMENT"))),
    code("goal_achieved", trace.some((record) => record.goalAchievedEverAfter || record.stateAfterId === "C-S4"), trace.filter((record) => record.goalAchievedEverAfter || record.stateAfterId === "C-S4").map((record) => record.observationIndex)),
    code("finish_invoked", actions.some((record) => actorId(record) === "C_FINISH"), indices(actions.filter((record) => actorId(record) === "C_FINISH"))),
    code("abandon_invoked", actions.some((record) => actorId(record) === "C_ABANDON"), indices(actions.filter((record) => actorId(record) === "C_ABANDON"))),
  ];

  if (isTechnicalInvalid(trace)) return output.map((item) => item.id === "finish_invoked" || item.id === "abandon_invoked" ? item : { ...item, value: null, status: "technical_invalid" });
  if (hasMissingCriticalEvidence(trace)) return output.map((item) => ({ ...item, value: null, status: "missing" }));
  return output;
}

function atomicMap(trace: ObservationRecord[]) {
  return new Map(deriveCourseConfigurationAtomicCodes(trace).map((item) => [item.id, item]));
}

function measureFromAtomic(id: string, atomic: AtomicCode | undefined): DerivedMeasure {
  if (!atomic) return unavailableMeasure(id, "missing");
  return atomic.status === "valid" ? validMeasure(id, atomic.value, atomic.evidenceObservationIndexes) : unavailableMeasure(id, atomic.status, atomic.evidenceObservationIndexes);
}

export function deriveCourseConfigurationMeasures(trace: ObservationRecord[]): DerivedMeasure[] {
  const atomics = atomicMap(trace);
  const get = (id: string) => atomics.get(id);
  const board = get("board_entered");
  const boardEligible = board?.status === "valid" && board.value === true;
  const actions = actionRecords(trace);
  const settingChanges = actions.filter(isSettingChange);
  const changedTargets = new Set(settingChanges.map(settingTarget).filter(Boolean) as CourseSettingId[]);
  const reversal = settingReversalAnalysis(trace);
  const firstCheck = actions.find((record) => actorId(record) === "C_CHECK_SETUP");
  const firstFailed = firstFailedCheckRecord(trace);
  const firstSuccess = firstSuccessfulCheckRecord(trace);
  const firstReview = actions.find((record) => actorId(record) === "C_ENROLL_ATTEMPT" && record.stateAfterId === "C-S3");
  const firstTour = actions.find((record) => actorId(record) === "C_TOUR_START");
  const firstChange = settingChanges[0];

  const technical = isTechnicalInvalid(trace);
  const missing = hasMissingCriticalEvidence(trace);
  const tech = (id: string) => unavailableMeasure(id, "technical_invalid", trace.filter((record) => record.qualityStatus === "technical_invalid").map((record) => record.observationIndex));

  let firstGuidance: DerivedMeasure;
  if (!boardEligible) firstGuidance = unavailableMeasure("first_guidance_timing", board?.status === "technical_invalid" ? "technical_invalid" : "not_applicable");
  else if (!firstTour) firstGuidance = validMeasure("first_guidance_timing", "never_used");
  else if (!firstChange || firstTour.observationIndex < firstChange.observationIndex) firstGuidance = validMeasure("first_guidance_timing", "before_any_setting_change", [firstTour.observationIndex]);
  else if (beforeState(firstTour).workspaceReady) firstGuidance = validMeasure("first_guidance_timing", "after_readiness", [firstTour.observationIndex]);
  else if (actions.some((record) => record.observationIndex < firstTour.observationIndex && actorId(record) === "C_CHECK_SETUP" && courseRequiredMatchCount(beforeState(record)) < COURSE_REQUIRED_SETTING_COUNT)) firstGuidance = validMeasure("first_guidance_timing", "after_failed_check", [firstTour.observationIndex]);
  else firstGuidance = validMeasure("first_guidance_timing", "after_setting_change_before_failed_check", [firstTour.observationIndex]);

  let failedRecovery: DerivedMeasure;
  if (!firstFailed) failedRecovery = unavailableMeasure("failed_verification_recovery_mode", "not_applicable");
  else {
    const window = actions.filter((record) => record.observationIndex > firstFailed.observationIndex)
      .filter((record, _, arr) => {
        const cutoff = arr.find((candidate) => actorId(candidate) === "C_CHECK_SETUP" || candidate.endingStatus !== null);
        return !cutoff || record.observationIndex <= cutoff.observationIndex;
      });
    const changed = window.some(isSettingChange);
    const guided = window.some((record) => actorId(record) === "C_TOUR_START");
    const value = changed && guided ? "configuration_and_guidance" : changed ? "configuration_only" : guided ? "guidance_only" : "neither";
    failedRecovery = validMeasure("failed_verification_recovery_mode", value, [firstFailed.observationIndex, ...indices(window)]);
  }

  let postReady: DerivedMeasure;
  if (!firstSuccess) postReady = unavailableMeasure("post_readiness_exploration", "not_applicable");
  else {
    const upper = firstReview?.observationIndex ?? Number.POSITIVE_INFINITY;
    const qualifying = actions.filter((record) => record.observationIndex > firstSuccess.observationIndex && record.observationIndex < upper)
      .filter((record) => isSettingChange(record) || ["C_TOUR_START", "C_DISPLAY_OPEN", "C_DISPLAY_CLOSE", "C_CHECK_SETUP"].includes(actorId(record) ?? ""));
    postReady = validMeasure("post_readiness_exploration", qualifying.length > 0 ? 1 : 0, [firstSuccess.observationIndex, ...indices(qualifying)]);
  }

  let verificationStrategy: DerivedMeasure;
  if (!boardEligible) verificationStrategy = unavailableMeasure("verification_strategy", board?.status === "technical_invalid" ? "technical_invalid" : "not_applicable");
  else if (!firstCheck) verificationStrategy = validMeasure("verification_strategy", "no_verification");
  else verificationStrategy = validMeasure("verification_strategy", courseRequiredMatchCount(beforeState(firstCheck)) === COURSE_REQUIRED_SETTING_COUNT ? "first_verification_at_full_match" : "verification_before_full_match", [firstCheck.observationIndex]);

  const ending = trace.at(-1)?.endingStatus;
  let taskOutcome: string;
  if (technical) taskOutcome = "technical_invalid";
  else if (ending === "explicit_abandonment") taskOutcome = "explicit_abandonment";
  else if (ending === "administrative_action_limit" || ending === "human_time_limit") taskOutcome = "administrative_censoring";
  else if (ending === "successful_finish") taskOutcome = "successful_finish";
  else taskOutcome = "incomplete_finish";

  const measures: DerivedMeasure[] = [
    boardEligible ? validMeasure("guidance_uptake", get("tour_started")?.value === true ? 1 : 0, get("tour_started")?.evidenceObservationIndexes ?? []) : unavailableMeasure("guidance_uptake", board?.status === "technical_invalid" ? "technical_invalid" : "not_applicable"),
    boardEligible ? validMeasure("tour_coverage", Number(get("unique_tour_steps_exposed")?.value ?? 0) / 6, get("unique_tour_steps_exposed")?.evidenceObservationIndexes ?? []) : unavailableMeasure("tour_coverage", board?.status === "technical_invalid" ? "technical_invalid" : "not_applicable"),
    firstGuidance,
    boardEligible ? validMeasure("setting_breadth", changedTargets.size / 7, indices(settingChanges), changedTargets.size, 7) : unavailableMeasure("setting_breadth", board?.status === "technical_invalid" ? "technical_invalid" : "not_applicable"),
    boardEligible ? validMeasure("required_setting_breadth", [...changedTargets].filter((target) => COURSE_REQUIRED_SETTING_IDS.includes(target)).length / COURSE_REQUIRED_SETTING_COUNT, indices(settingChanges), [...changedTargets].filter((target) => COURSE_REQUIRED_SETTING_IDS.includes(target)).length, COURSE_REQUIRED_SETTING_COUNT) : unavailableMeasure("required_setting_breadth", board?.status === "technical_invalid" ? "technical_invalid" : "not_applicable"),
    boardEligible ? validMeasure("unconstrained_setting_breadth", [...changedTargets].filter((target) => COURSE_UNCONSTRAINED_SETTING_IDS.includes(target)).length / COURSE_UNCONSTRAINED_SETTING_COUNT, indices(settingChanges), [...changedTargets].filter((target) => COURSE_UNCONSTRAINED_SETTING_IDS.includes(target)).length, COURSE_UNCONSTRAINED_SETTING_COUNT) : unavailableMeasure("unconstrained_setting_breadth", board?.status === "technical_invalid" ? "technical_invalid" : "not_applicable"),
    boardEligible ? validMeasure("broader_manipulation", [...changedTargets].some((target) => COURSE_UNCONSTRAINED_SETTING_IDS.includes(target)) ? 1 : 0, indices(settingChanges)) : unavailableMeasure("broader_manipulation", board?.status === "technical_invalid" ? "technical_invalid" : "not_applicable"),
    boardEligible ? validMeasure("any_setting_reversal", reversal.reversalCount > 0 ? 1 : 0, reversal.evidence) : unavailableMeasure("any_setting_reversal", board?.status === "technical_invalid" ? "technical_invalid" : "not_applicable"),
    changedTargets.size ? validMeasure("reversal_breadth", reversal.reversedTargets.size / changedTargets.size, reversal.evidence, reversal.reversedTargets.size, changedTargets.size) : unavailableMeasure("reversal_breadth", technical ? "technical_invalid" : "not_applicable"),
    firstCheck ? validMeasure("first_verification_stage", courseRequiredMatchCount(beforeState(firstCheck)) / COURSE_REQUIRED_SETTING_COUNT, [firstCheck.observationIndex], courseRequiredMatchCount(beforeState(firstCheck)), COURSE_REQUIRED_SETTING_COUNT) : unavailableMeasure("first_verification_stage", technical ? "technical_invalid" : "not_applicable"),
    verificationStrategy,
    failedRecovery,
    postReady,
    boardEligible ? validMeasure("readiness_invalidation", Number(get("readiness_invalidation_count")?.value ?? 0) > 0 ? 1 : 0, get("readiness_invalidation_count")?.evidenceObservationIndexes ?? []) : unavailableMeasure("readiness_invalidation", board?.status === "technical_invalid" ? "technical_invalid" : "not_applicable"),
    measureFromAtomic("reverification_after_invalidation", get("reverified_after_invalidation")),
    validMeasure("premature_progression_attempts", Number(get("premature_enrollment_count")?.value ?? 0), get("premature_enrollment_count")?.evidenceObservationIndexes ?? []),
    validMeasure("review_reconsideration", Number(get("review_back_count")?.value ?? 0) > 0 ? 1 : 0, get("review_back_count")?.evidenceObservationIndexes ?? []),
    validMeasure("review_cycle_count", actions.filter((record) => actorId(record) === "C_ENROLL_ATTEMPT" && record.stateAfterId === "C-S3").length, indices(actions.filter((record) => actorId(record) === "C_ENROLL_ATTEMPT" && record.stateAfterId === "C-S3"))),
    validMeasure("task_outcome", taskOutcome, trace.length ? [trace.at(-1)!.observationIndex] : []),
  ];

  if (technical) return measures.map((measure) => measure.id === "task_outcome" ? measure : tech(measure.id));
  if (missing) return measures.map((measure) => unavailableMeasure(measure.id, "missing", trace.filter((record) => record.qualityStatus === "missing_critical_evidence").map((record) => record.observationIndex)));
  return measures;
}

// Preserve numerator/denominator metadata without widening the generic helper signature.
function validMeasure(id: string, value: DerivedMeasure["value"], evidenceObservationIndexes: number[] = [], numerator?: number, denominator?: number): DerivedMeasure {
  return { id, value, status: "valid", evidenceObservationIndexes, ...(numerator !== undefined ? { numerator } : {}), ...(denominator !== undefined ? { denominator } : {}) };
}
