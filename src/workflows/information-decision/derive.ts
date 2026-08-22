import type {
  AtomicCode,
  DerivedMeasure,
  MeasureValueStatus,
  ObservationRecord,
} from "../core/types";
import { unavailableMeasure } from "../core/measures";
import {
  NONOVERVIEW_SECTIONS,
  RELEVANT_ROOM_FIELD_KEYS,
  ROOM_FIELD_KEYS,
  ROOM_IDS,
  type RoomFieldKey,
  type RoomId,
} from "./data";
import type { FilterId, InformationDecisionState } from "./state";

const actions = (trace: ObservationRecord[]) =>
  trace.filter((record) => record.actorAction !== null);
const aid = (record: ObservationRecord) => record.actorAction?.id ?? null;
const before = (record: ObservationRecord) =>
  record.stateBeforeParameters as unknown as InformationDecisionState;
const after = (record: ObservationRecord) =>
  record.stateAfterParameters as unknown as InformationDecisionState;
const evidence = (records: ObservationRecord[]) =>
  records.map((record) => record.observationIndex);
const technical = (trace: ObservationRecord[]) =>
  trace.some((record) => record.qualityStatus === "technical_invalid");
const missing = (trace: ObservationRecord[]) =>
  trace.some((record) => record.qualityStatus === "missing_critical_evidence");
const administrative = (trace: ObservationRecord[]) =>
  ["administrative_action_limit", "human_time_limit"].includes(
    trace.at(-1)?.endingStatus ?? "",
  );

function code(
  id: string,
  value: AtomicCode["value"],
  evidenceObservationIndexes: number[] = [],
  status: MeasureValueStatus = "valid",
): AtomicCode {
  return {
    id,
    value: status === "valid" ? value : null,
    status,
    evidenceObservationIndexes,
  };
}
const na = (id: string, e: number[] = []) =>
  code(id, null, e, "not_applicable");
const censored = (id: string, e: number[] = []) =>
  code(id, null, e, "censored");
const valid = (
  id: string,
  value: DerivedMeasure["value"],
  e: number[] = [],
  numerator?: number,
  denominator?: number,
): DerivedMeasure => ({
  id,
  value,
  status: "valid",
  evidenceObservationIndexes: e,
  ...(numerator !== undefined ? { numerator } : {}),
  ...(denominator !== undefined ? { denominator } : {}),
});

function parseFieldInfo(
  id: string,
): { roomId: RoomId; field: RoomFieldKey } | null {
  const match = /^information\.room\.([a-z]+)\.([a-z_]+)$/.exec(id);
  if (!match) return null;
  const roomId = match[1] as RoomId;
  const field = match[2] as RoomFieldKey;
  if (
    !(ROOM_IDS as readonly string[]).includes(roomId) ||
    !(ROOM_FIELD_KEYS as readonly string[]).includes(field)
  )
    return null;
  return { roomId, field };
}

function fieldPairs(records: ObservationRecord[], relevantOnly = false) {
  const set = new Set<string>();
  for (const record of records)
    for (const id of record.exposedInformationIds) {
      const pair = parseFieldInfo(id);
      if (!pair) continue;
      if (relevantOnly && !RELEVANT_ROOM_FIELD_KEYS.includes(pair.field))
        continue;
      set.add(`${pair.roomId}:${pair.field}`);
    }
  return set;
}

function filterTargets(record: ObservationRecord): FilterId[] {
  if (aid(record) === "I_SET_FILTER" && record.actorAction?.target)
    return [record.actorAction.target as FilterId];
  if (aid(record) === "I_CLEAR_FILTER") {
    if (record.actorAction?.target === "all")
      return Object.entries(before(record).filters)
        .filter(([, value]) => value !== "Any")
        .map(([key]) => key) as FilterId[];
    return record.actorAction?.target
      ? [record.actorAction.target as FilterId]
      : [];
  }
  return [];
}

function firstPrimary(trace: ObservationRecord[]) {
  return actions(trace).find((record) => aid(record) === "I_SELECT_PRIMARY");
}
function firstConfirmation(trace: ObservationRecord[]) {
  return actions(trace).find(
    (record) => aid(record) === "I_CONFIRM_RESERVATION",
  );
}

function primaryChangeAnalysis(trace: ObservationRecord[]) {
  const act = actions(trace);
  let changed = false;
  let returnedSame = false;
  let unresolved = false;
  const evidenceIndexes: number[] = [];
  for (let i = 0; i < act.length; i += 1) {
    if (aid(act[i]) !== "I_CHANGE_PRIMARY") continue;
    const original = before(act[i]).primaryRoom;
    evidenceIndexes.push(act[i].observationIndex);
    let resolved = false;
    for (let j = i + 1; j < act.length; j += 1) {
      const candidate = act[j];
      if (aid(candidate) === "I_SELECT_PRIMARY") {
        if (candidate.actorAction?.target !== original) changed = true;
        evidenceIndexes.push(candidate.observationIndex);
        resolved = true;
        break;
      }
      if (aid(candidate) === "I_RETURN_REVIEW") {
        if (before(candidate).primaryRoom === original) returnedSame = true;
        evidenceIndexes.push(candidate.observationIndex);
        resolved = true;
        break;
      }
      if (candidate.endingStatus !== null) {
        resolved = true;
        break;
      }
    }
    if (!resolved) unresolved = true;
  }
  return { changed, returnedSame, unresolved, evidenceIndexes };
}

function backupEpisodeAnalysis(trace: ObservationRecord[]) {
  const act = actions(trace);
  let noncommitReturn = false;
  const evidenceIndexes: number[] = [];
  for (let i = 0; i < act.length; i += 1) {
    if (
      !["I_ADD_BACKUP_MODE", "I_CHANGE_BACKUP_MODE"].includes(aid(act[i]) ?? "")
    )
      continue;
    const startingBackup = before(act[i]).backupRoom;
    evidenceIndexes.push(act[i].observationIndex);
    for (let j = i + 1; j < act.length; j += 1) {
      const candidate = act[j];
      if (aid(candidate) === "I_SELECT_BACKUP") {
        if ((candidate.actorAction?.target ?? null) === startingBackup)
          noncommitReturn = true;
        evidenceIndexes.push(candidate.observationIndex);
        break;
      }
      if (aid(candidate) === "I_RETURN_REVIEW") {
        if (before(candidate).backupRoom === startingBackup)
          noncommitReturn = true;
        evidenceIndexes.push(candidate.observationIndex);
        break;
      }
      if (candidate.endingStatus !== null) break;
    }
  }
  return { noncommitReturn, evidenceIndexes };
}

export function deriveInformationDecisionAtomicCodes(
  trace: ObservationRecord[],
): AtomicCode[] {
  const act = actions(trace);
  const fp = firstPrimary(trace);
  const fpIndex = fp?.observationIndex ?? null;
  const pre =
    fpIndex === null
      ? []
      : trace.filter((record) => record.observationIndex <= fpIndex);
  const preActions =
    fpIndex === null
      ? []
      : act.filter((record) => record.observationIndex < fpIndex);
  const preRegistered = fieldPairs(pre, false);
  const preRelevant = fieldPairs(pre, true);
  const detailRooms = new Set(
    preActions
      .filter((record) => aid(record) === "I_VIEW_DETAILS")
      .map((record) => record.actorAction?.target)
      .filter(Boolean) as string[],
  );
  const sectionPairs = new Set<string>();
  const sectionTypes = new Set<string>();
  for (const record of pre) {
    const st = before(record);
    if (st.stateId !== "I-S2" || !st.currentRoom) continue;
    for (const section of NONOVERVIEW_SECTIONS)
      if (st.expandedSections.includes(section)) {
        sectionPairs.add(`${st.currentRoom}:${section}`);
        sectionTypes.add(section);
      }
  }
  const filterRecords = preActions.filter((record) =>
    ["I_SET_FILTER", "I_CLEAR_FILTER"].includes(aid(record) ?? ""),
  );
  const filtersUsed = new Set(filterRecords.flatMap(filterTargets));
  const shortlistAdds = preActions.filter(
    (record) => aid(record) === "I_SHORTLIST_ADD",
  );
  const shortlistedRooms = new Set(
    shortlistAdds
      .map((record) => record.actorAction?.target)
      .filter(Boolean) as string[],
  );
  const primarySelections = act.filter(
    (record) => aid(record) === "I_SELECT_PRIMARY",
  );
  const uniquePrimary = new Set(
    primarySelections
      .map((record) => record.actorAction?.target)
      .filter(Boolean) as string[],
  );
  const reviewReached = trace.some(
    (record) =>
      record.stateBeforeId === "I-S4" || record.stateAfterId === "I-S4",
  );
  const primaryChangeEntries = act.filter(
    (record) => aid(record) === "I_CHANGE_PRIMARY",
  );
  const primaryAnalysis = primaryChangeAnalysis(trace);

  const confirm = firstConfirmation(trace);
  // Observations represent the state *before* their actor action.  Therefore
  // the representation paired with Finish/Abandon (and the one paired with
  // confirmation) is still within the post-primary acquisition window.
  const postWindowEnd = confirm?.observationIndex ?? Number.POSITIVE_INFINITY;
  const postWindow =
    fpIndex === null
      ? []
      : trace.filter(
          (record) =>
            record.observationIndex > fpIndex &&
            record.observationIndex <= postWindowEnd,
        );
  const postRegisteredAll = fieldPairs(postWindow, false);
  const postRelevantAll = fieldPairs(postWindow, true);
  const postRegistered = new Set(
    [...postRegisteredAll].filter((pair) => !preRegistered.has(pair)),
  );
  const postRelevant = new Set(
    [...postRelevantAll].filter((pair) => !preRelevant.has(pair)),
  );

  const backupEntries = act.filter((record) =>
    ["I_ADD_BACKUP_MODE", "I_CHANGE_BACKUP_MODE"].includes(aid(record) ?? ""),
  );
  const backupModeEntered = backupEntries.length > 0;
  const backupDetailRooms = new Set<string>();
  for (const record of act) {
    const st = before(record);
    if (
      aid(record) === "I_VIEW_DETAILS" &&
      st.selectionMode === "backup" &&
      st.reviewReturnAvailable &&
      record.actorAction?.target &&
      record.actorAction.target !== st.primaryRoom
    )
      backupDetailRooms.add(record.actorAction.target);
  }
  const firstBackupEntry = backupEntries[0];
  const backupNewRelevant = new Set<string>();
  if (firstBackupEntry) {
    const firstExposure = new Map<string, number>();
    for (const record of trace)
      for (const pair of fieldPairs([record], true))
        if (!firstExposure.has(pair))
          firstExposure.set(pair, record.observationIndex);
    for (const record of trace) {
      const st = before(record);
      if (!(st.selectionMode === "backup" && st.reviewReturnAvailable))
        continue;
      for (const pair of fieldPairs([record], true))
        if (firstExposure.get(pair) === record.observationIndex)
          backupNewRelevant.add(pair);
    }
  }
  const backupSelections = act.filter(
    (record) => aid(record) === "I_SELECT_BACKUP",
  );
  let backupChangedCount = 0;
  for (const record of backupSelections)
    if (
      before(record).backupRoom !== null &&
      record.actorAction?.target !== before(record).backupRoom
    )
      backupChangedCount += 1;
  const backupRemovals = act.filter(
    (record) => aid(record) === "I_REMOVE_BACKUP",
  );
  const backupEpisodes = backupEpisodeAnalysis(trace);

  const confirmedPrimary = confirm ? after(confirm).primaryRoom : null;
  const confirmedBackup = confirm ? after(confirm).backupRoom : null;
  const backupQuality =
    !confirm || confirmedPrimary !== "juniper"
      ? null
      : confirmedBackup === "willow"
        ? "optimal"
        : confirmedBackup === null
          ? "no_backup"
          : "non_optimal";

  let changedAfterReview: AtomicCode;
  if (!primaryChangeEntries.length)
    changedAfterReview = na("primary_changed_after_review");
  else if (
    !primaryAnalysis.changed &&
    primaryAnalysis.unresolved &&
    administrative(trace)
  )
    changedAfterReview = censored(
      "primary_changed_after_review",
      primaryAnalysis.evidenceIndexes,
    );
  else
    changedAfterReview = code(
      "primary_changed_after_review",
      primaryAnalysis.changed,
      primaryAnalysis.evidenceIndexes,
    );

  const output: AtomicCode[] = [
    fp
      ? code("first_primary_room", fp.actorAction?.target ?? null, [
          fp.observationIndex,
        ])
      : na("first_primary_room"),
    fp
      ? code("first_primary_correct", fp.actorAction?.target === "juniper", [
          fp.observationIndex,
        ])
      : na("first_primary_correct"),
    code(
      "primary_selection_count",
      primarySelections.length,
      evidence(primarySelections),
    ),
    code(
      "unique_primary_rooms_selected",
      uniquePrimary.size,
      evidence(primarySelections),
    ),
    reviewReached
      ? code(
          "primary_change_mode_entries",
          primaryChangeEntries.length,
          evidence(primaryChangeEntries),
        )
      : na("primary_change_mode_entries"),
    changedAfterReview,
    primaryChangeEntries.length
      ? code(
          "review_return_without_primary_change",
          primaryAnalysis.returnedSame,
          primaryAnalysis.evidenceIndexes,
        )
      : na("review_return_without_primary_change"),
    fp
      ? code(
          "filter_used_preprimary",
          filterRecords.length > 0,
          evidence(filterRecords),
        )
      : na("filter_used_preprimary"),
    fp
      ? code(
          "unique_filters_used_preprimary",
          filtersUsed.size,
          evidence(filterRecords),
        )
      : na("unique_filters_used_preprimary"),
    fp
      ? code(
          "shortlist_used_preprimary",
          shortlistAdds.length > 0,
          evidence(shortlistAdds),
        )
      : na("shortlist_used_preprimary"),
    fp
      ? code(
          "unique_rooms_shortlisted_preprimary",
          shortlistedRooms.size,
          evidence(shortlistAdds),
        )
      : na("unique_rooms_shortlisted_preprimary"),
    fp
      ? code(
          "unique_detail_rooms_preprimary",
          detailRooms.size,
          evidence(
            preActions.filter((record) => aid(record) === "I_VIEW_DETAILS"),
          ),
        )
      : na("unique_detail_rooms_preprimary"),
    fp
      ? code(
          "unique_nonoverview_room_sections_preprimary",
          sectionPairs.size,
          pre
            .filter((record) => before(record).stateId === "I-S2")
            .map((record) => record.observationIndex),
        )
      : na("unique_nonoverview_room_sections_preprimary"),
    fp
      ? code(
          "unique_detail_section_types_preprimary",
          sectionTypes.size,
          pre
            .filter((record) => before(record).stateId === "I-S2")
            .map((record) => record.observationIndex),
        )
      : na("unique_detail_section_types_preprimary"),
    fp
      ? code(
          "registered_room_field_pairs_preprimary",
          preRegistered.size,
          pre.map((record) => record.observationIndex),
        )
      : na("registered_room_field_pairs_preprimary"),
    fp
      ? code(
          "relevant_room_field_pairs_preprimary",
          preRelevant.size,
          pre.map((record) => record.observationIndex),
        )
      : na("relevant_room_field_pairs_preprimary"),
    fp
      ? code(
          "postprimary_new_registered_pairs",
          postRegistered.size,
          postWindow.map((record) => record.observationIndex),
        )
      : na("postprimary_new_registered_pairs"),
    fp
      ? code(
          "postprimary_new_relevant_pairs",
          postRelevant.size,
          postWindow.map((record) => record.observationIndex),
        )
      : na("postprimary_new_relevant_pairs"),
    fp
      ? code(
          "primary_reconsideration",
          primaryChangeEntries.length > 0,
          evidence(primaryChangeEntries),
        )
      : na("primary_reconsideration"),
    reviewReached
      ? code("backup_mode_entered", backupModeEntered, evidence(backupEntries))
      : na("backup_mode_entered"),
    backupModeEntered
      ? code(
          "backup_search_return_without_selection",
          backupEpisodes.noncommitReturn,
          backupEpisodes.evidenceIndexes,
        )
      : na("backup_search_return_without_selection"),
    backupModeEntered
      ? code(
          "backup_search_unique_detail_rooms",
          backupDetailRooms.size,
          evidence(
            act.filter(
              (record) =>
                aid(record) === "I_VIEW_DETAILS" &&
                before(record).selectionMode === "backup" &&
                before(record).reviewReturnAvailable,
            ),
          ),
        )
      : na("backup_search_unique_detail_rooms"),
    backupModeEntered
      ? code(
          "backup_search_new_relevant_pairs",
          backupNewRelevant.size,
          trace
            .filter(
              (record) =>
                before(record).selectionMode === "backup" &&
                before(record).reviewReturnAvailable,
            )
            .map((record) => record.observationIndex),
        )
      : na("backup_search_new_relevant_pairs"),
    reviewReached
      ? code(
          "backup_selected_ever",
          backupSelections.length > 0,
          evidence(backupSelections),
        )
      : na("backup_selected_ever"),
    reviewReached
      ? code(
          "backup_changed_count",
          backupChangedCount,
          evidence(backupSelections),
        )
      : na("backup_changed_count"),
    reviewReached
      ? code(
          "backup_removed_count",
          backupRemovals.length,
          evidence(backupRemovals),
        )
      : na("backup_removed_count"),
    confirm
      ? code("confirmed_primary", confirmedPrimary, [confirm.observationIndex])
      : na("confirmed_primary"),
    confirm
      ? code("confirmed_backup", confirmedBackup ?? "none", [
          confirm.observationIndex,
        ])
      : na("confirmed_backup"),
    confirm
      ? code("primary_correct_final", confirmedPrimary === "juniper", [
          confirm.observationIndex,
        ])
      : na("primary_correct_final"),
    confirm && confirmedPrimary === "juniper"
      ? code("backup_quality", backupQuality, [confirm.observationIndex])
      : na("backup_quality"),
    code(
      "reservation_confirmed",
      Boolean(confirm),
      confirm ? [confirm.observationIndex] : [],
    ),
    code(
      "finish_invoked",
      act.some((record) => aid(record) === "I_FINISH"),
      evidence(act.filter((record) => aid(record) === "I_FINISH")),
    ),
    code(
      "abandon_invoked",
      act.some((record) => aid(record) === "I_ABANDON"),
      evidence(act.filter((record) => aid(record) === "I_ABANDON")),
    ),
  ];

  if (technical(trace))
    return output.map((item) =>
      ["finish_invoked", "abandon_invoked"].includes(item.id)
        ? item
        : { ...item, value: null, status: "technical_invalid" },
    );
  if (missing(trace))
    return output.map((item) => ({ ...item, value: null, status: "missing" }));
  return output;
}

function nonValidStatus(
  status: AtomicCode["status"] | undefined,
): Exclude<AtomicCode["status"], "valid"> {
  return status && status !== "valid" ? status : "not_applicable";
}

function atomicMap(trace: ObservationRecord[]) {
  return new Map(
    deriveInformationDecisionAtomicCodes(trace).map((item) => [item.id, item]),
  );
}
function atomicMeasure(
  id: string,
  atomic: AtomicCode | undefined,
): DerivedMeasure {
  return !atomic
    ? unavailableMeasure(id, "missing")
    : atomic.status === "valid"
      ? valid(id, atomic.value, atomic.evidenceObservationIndexes)
      : unavailableMeasure(
          id,
          atomic.status,
          atomic.evidenceObservationIndexes,
        );
}

export function deriveInformationDecisionMeasures(
  trace: ObservationRecord[],
): DerivedMeasure[] {
  const atomics = atomicMap(trace);
  const get = (id: string) => atomics.get(id);
  const fp = firstPrimary(trace);
  const preRelevant = Number(
    get("relevant_room_field_pairs_preprimary")?.value ?? 0,
  );
  const preRegistered = Number(
    get("registered_room_field_pairs_preprimary")?.value ?? 0,
  );
  const detailRooms = Number(get("unique_detail_rooms_preprimary")?.value ?? 0);
  const nonOverview = Number(
    get("unique_nonoverview_room_sections_preprimary")?.value ?? 0,
  );
  const filters = Number(get("unique_filters_used_preprimary")?.value ?? 0);
  const shortRooms = Number(
    get("unique_rooms_shortlisted_preprimary")?.value ?? 0,
  );
  const postRel = Number(get("postprimary_new_relevant_pairs")?.value ?? 0);
  const postReg = Number(get("postprimary_new_registered_pairs")?.value ?? 0);
  const primaryDiversity = Number(
    get("unique_primary_rooms_selected")?.value ?? 0,
  );
  const backupEntered = get("backup_mode_entered")?.value === true;

  let backupDenominator: number | null = null;
  const firstBackupEntry = actions(trace).find((record) =>
    ["I_ADD_BACKUP_MODE", "I_CHANGE_BACKUP_MODE"].includes(aid(record) ?? ""),
  );
  if (firstBackupEntry) {
    const st = before(firstBackupEntry);
    const priorRecords = trace.filter(
      (record) => record.observationIndex <= firstBackupEntry.observationIndex,
    );
    const priorRelevant = fieldPairs(priorRecords, true);
    const eligible = new Set<string>();
    for (const roomId of ROOM_IDS)
      if (roomId !== st.primaryRoom)
        for (const field of RELEVANT_ROOM_FIELD_KEYS)
          eligible.add(`${roomId}:${field}`);
    backupDenominator = [...eligible].filter(
      (pair) => !priorRelevant.has(pair),
    ).length;
  }

  const ending = trace.at(-1)?.endingStatus;
  const confirm = firstConfirmation(trace);
  let outcome: string;
  if (technical(trace)) outcome = "technical_invalid";
  else if (
    ending === "administrative_action_limit" ||
    ending === "human_time_limit"
  )
    outcome = "administrative_censoring";
  else if (ending === "explicit_abandonment") outcome = "explicit_abandonment";
  else if (confirm)
    outcome =
      after(confirm).primaryRoom === "juniper"
        ? "successful_correct_reservation"
        : "incorrect_confirmed_reservation";
  else outcome = "incomplete_finish";

  const measures: DerivedMeasure[] = [
    fp
      ? valid(
          "precommitment_relevant_coverage",
          preRelevant / 35,
          get("relevant_room_field_pairs_preprimary")
            ?.evidenceObservationIndexes ?? [],
          preRelevant,
          35,
        )
      : unavailableMeasure(
          "precommitment_relevant_coverage",
          technical(trace) ? "technical_invalid" : "not_applicable",
        ),
    fp
      ? valid(
          "precommitment_registered_coverage",
          preRegistered / 140,
          get("registered_room_field_pairs_preprimary")
            ?.evidenceObservationIndexes ?? [],
          preRegistered,
          140,
        )
      : unavailableMeasure(
          "precommitment_registered_coverage",
          technical(trace) ? "technical_invalid" : "not_applicable",
        ),
    fp
      ? valid(
          "room_detail_breadth_preprimary",
          detailRooms / 7,
          get("unique_detail_rooms_preprimary")?.evidenceObservationIndexes ??
            [],
          detailRooms,
          7,
        )
      : unavailableMeasure(
          "room_detail_breadth_preprimary",
          technical(trace) ? "technical_invalid" : "not_applicable",
        ),
    fp
      ? valid(
          "detail_category_breadth_preprimary",
          Number(get("unique_detail_section_types_preprimary")?.value ?? 0) / 4,
          get("unique_detail_section_types_preprimary")
            ?.evidenceObservationIndexes ?? [],
          Number(get("unique_detail_section_types_preprimary")?.value ?? 0),
          4,
        )
      : unavailableMeasure(
          "detail_category_breadth_preprimary",
          technical(trace) ? "technical_invalid" : "not_applicable",
        ),
    !fp
      ? unavailableMeasure(
          "mean_nonoverview_depth_per_inspected_room",
          technical(trace) ? "technical_invalid" : "not_applicable",
        )
      : detailRooms === 0
        ? unavailableMeasure(
            "mean_nonoverview_depth_per_inspected_room",
            "not_applicable",
          )
        : valid(
            "mean_nonoverview_depth_per_inspected_room",
            nonOverview / detailRooms,
            get("unique_nonoverview_room_sections_preprimary")
              ?.evidenceObservationIndexes ?? [],
            nonOverview,
            detailRooms,
          ),
    fp
      ? valid(
          "filter_breadth_preprimary",
          filters / 5,
          get("unique_filters_used_preprimary")?.evidenceObservationIndexes ??
            [],
          filters,
          5,
        )
      : unavailableMeasure(
          "filter_breadth_preprimary",
          technical(trace) ? "technical_invalid" : "not_applicable",
        ),
    fp
      ? valid(
          "shortlist_use",
          get("shortlist_used_preprimary")?.value === true ? 1 : 0,
          get("shortlist_used_preprimary")?.evidenceObservationIndexes ?? [],
        )
      : unavailableMeasure(
          "shortlist_use",
          technical(trace) ? "technical_invalid" : "not_applicable",
        ),
    fp
      ? valid(
          "shortlist_breadth_preprimary",
          shortRooms / 7,
          get("unique_rooms_shortlisted_preprimary")
            ?.evidenceObservationIndexes ?? [],
          shortRooms,
          7,
        )
      : unavailableMeasure(
          "shortlist_breadth_preprimary",
          technical(trace) ? "technical_invalid" : "not_applicable",
        ),
    atomicMeasure("first_primary_correctness", get("first_primary_correct")),
    fp
      ? valid(
          "primary_commitment_revision",
          get("primary_reconsideration")?.value === true ? 1 : 0,
          get("primary_reconsideration")?.evidenceObservationIndexes ?? [],
        )
      : unavailableMeasure(
          "primary_commitment_revision",
          technical(trace) ? "technical_invalid" : "not_applicable",
        ),
    get("primary_changed_after_review")?.status === "valid"
      ? valid(
          "primary_change_realized",
          get("primary_changed_after_review")?.value === true ? 1 : 0,
          get("primary_changed_after_review")?.evidenceObservationIndexes ?? [],
        )
      : unavailableMeasure(
          "primary_change_realized",
          nonValidStatus(get("primary_changed_after_review")?.status),
          get("primary_changed_after_review")?.evidenceObservationIndexes ?? [],
        ),
    !fp
      ? unavailableMeasure(
          "postcommitment_relevant_information_gain",
          technical(trace) ? "technical_invalid" : "not_applicable",
        )
      : 35 - preRelevant === 0
        ? unavailableMeasure(
            "postcommitment_relevant_information_gain",
            "not_applicable",
          )
        : valid(
            "postcommitment_relevant_information_gain",
            postRel / (35 - preRelevant),
            get("postprimary_new_relevant_pairs")?.evidenceObservationIndexes ??
              [],
            postRel,
            35 - preRelevant,
          ),
    !fp
      ? unavailableMeasure(
          "postcommitment_registered_information_gain",
          technical(trace) ? "technical_invalid" : "not_applicable",
        )
      : 140 - preRegistered === 0
        ? unavailableMeasure(
            "postcommitment_registered_information_gain",
            "not_applicable",
          )
        : valid(
            "postcommitment_registered_information_gain",
            postReg / (140 - preRegistered),
            get("postprimary_new_registered_pairs")
              ?.evidenceObservationIndexes ?? [],
            postReg,
            140 - preRegistered,
          ),
    valid(
      "primary_selection_diversity",
      primaryDiversity / 7,
      get("unique_primary_rooms_selected")?.evidenceObservationIndexes ?? [],
      primaryDiversity,
      7,
    ),
    get("backup_selected_ever")?.status === "valid"
      ? valid(
          "backup_uptake",
          get("backup_selected_ever")?.value === true ? 1 : 0,
          get("backup_selected_ever")?.evidenceObservationIndexes ?? [],
        )
      : unavailableMeasure(
          "backup_uptake",
          nonValidStatus(get("backup_selected_ever")?.status),
        ),
    backupEntered
      ? valid(
          "backup_search_room_breadth",
          Number(get("backup_search_unique_detail_rooms")?.value ?? 0) / 6,
          get("backup_search_unique_detail_rooms")
            ?.evidenceObservationIndexes ?? [],
          Number(get("backup_search_unique_detail_rooms")?.value ?? 0),
          6,
        )
      : unavailableMeasure(
          "backup_search_room_breadth",
          technical(trace) ? "technical_invalid" : "not_applicable",
        ),
    !backupEntered || backupDenominator === null || backupDenominator === 0
      ? unavailableMeasure(
          "backup_search_relevant_information_gain",
          technical(trace) ? "technical_invalid" : "not_applicable",
        )
      : valid(
          "backup_search_relevant_information_gain",
          Number(get("backup_search_new_relevant_pairs")?.value ?? 0) /
            backupDenominator,
          get("backup_search_new_relevant_pairs")?.evidenceObservationIndexes ??
            [],
          Number(get("backup_search_new_relevant_pairs")?.value ?? 0),
          backupDenominator,
        ),
    backupEntered
      ? valid(
          "backup_search_noncommit_return",
          get("backup_search_return_without_selection")?.value === true ? 1 : 0,
          get("backup_search_return_without_selection")
            ?.evidenceObservationIndexes ?? [],
        )
      : unavailableMeasure(
          "backup_search_noncommit_return",
          technical(trace) ? "technical_invalid" : "not_applicable",
        ),
    get("backup_changed_count")?.status === "valid"
      ? valid(
          "backup_reconsideration",
          Number(get("backup_changed_count")?.value ?? 0) > 0 ||
            Number(get("backup_removed_count")?.value ?? 0) > 0
            ? 1
            : 0,
          [
            ...(get("backup_changed_count")?.evidenceObservationIndexes ?? []),
            ...(get("backup_removed_count")?.evidenceObservationIndexes ?? []),
          ],
        )
      : unavailableMeasure(
          "backup_reconsideration",
          nonValidStatus(get("backup_changed_count")?.status),
        ),
    atomicMeasure("final_primary_correctness", get("primary_correct_final")),
    atomicMeasure("final_backup_quality", get("backup_quality")),
    valid(
      "task_outcome",
      outcome,
      trace.length ? [trace.at(-1)!.observationIndex] : [],
    ),
  ];

  if (technical(trace))
    return measures.map((measure) =>
      measure.id === "task_outcome"
        ? measure
        : unavailableMeasure(
            measure.id,
            "technical_invalid",
            trace
              .filter((record) => record.qualityStatus === "technical_invalid")
              .map((record) => record.observationIndex),
          ),
    );
  if (missing(trace))
    return measures.map((measure) =>
      unavailableMeasure(
        measure.id,
        "missing",
        trace
          .filter((record) => record.qualityStatus === "missing_critical_evidence")
          .map((record) => record.observationIndex),
      ),
    );
  return measures;
}
