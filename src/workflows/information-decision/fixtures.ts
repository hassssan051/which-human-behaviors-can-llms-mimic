import type { ReferenceFixture, SemanticAction, SemanticActionFamily } from "../core/types";

const a = (id: string, family: SemanticActionFamily, target?: string, after?: string): SemanticAction => ({ id, family, ...(target ? { target } : {}), ...(after !== undefined ? { after } : {}) });
const begin = a("I_BEGIN", "navigate");
const selectPrimary = (room: string) => a("I_SELECT_PRIMARY", "commit_provisional", room);
const selectBackup = (room: string) => a("I_SELECT_BACKUP", "commit_provisional", room);
const details = (room: string) => a("I_VIEW_DETAILS", "open_information", room);
const open = (section: string) => a("I_OPEN_SECTION", "open_information", section);
const backRooms = a("I_BACK_ROOMS", "navigate");
const confirmFinish = [a("I_CONFIRM_RESERVATION", "commit_final"), a("I_FINISH", "finish")];

export const informationDecisionFixtures: ReferenceFixture<SemanticAction>[] = [
  {
    id: "I-R1",
    purpose: "Early direct commitment",
    conditionVariant: { roomOrderVariant: "R1" },
    actions: [begin, selectPrimary("harbor"), ...confirmFinish],
    expected: {
      atomicCodeValues: { unique_detail_rooms_preprimary: 0, primary_reconsideration: false },
      derivedMeasureValues: { precommitment_registered_coverage: 28 / 140, precommitment_relevant_coverage: 7 / 35, room_detail_breadth_preprimary: 0, task_outcome: "incorrect_confirmed_reservation" },
      endingStatus: "incomplete_finish",
    },
  },
  {
    id: "I-R2",
    purpose: "Broad precommitment inspection",
    conditionVariant: { roomOrderVariant: "R2" },
    actions: [
      begin,
      details("harbor"), open("technology"), open("policies"), backRooms,
      details("cedar"), open("technology"), open("accessibility"), backRooms,
      details("willow"), open("features"), open("policies"), backRooms,
      details("juniper"), open("technology"), open("features"), open("accessibility"), open("policies"),
      selectPrimary("juniper"), ...confirmFinish,
    ],
    expected: { derivedMeasureValues: { first_primary_correctness: true, primary_commitment_revision: 0, task_outcome: "successful_correct_reservation" }, endingStatus: "successful_finish" },
  },
  {
    id: "I-R3",
    purpose: "Filter first",
    conditionVariant: { roomOrderVariant: "R3" },
    actions: [
      begin,
      a("I_SET_FILTER", "apply_filter", "capacity", "8+"),
      a("I_SET_FILTER", "apply_filter", "video", "Yes"),
      a("I_SET_FILTER", "apply_filter", "stepFree", "Yes"),
      details("juniper"), open("policies"), open("features"), selectPrimary("juniper"), ...confirmFinish,
    ],
    expected: { atomicCodeValues: { filter_used_preprimary: true, unique_filters_used_preprimary: 3 }, derivedMeasureValues: { filter_breadth_preprimary: 3 / 5, task_outcome: "successful_correct_reservation" }, endingStatus: "successful_finish" },
  },
  {
    id: "I-R4",
    purpose: "Shortlist-assisted decision",
    conditionVariant: { roomOrderVariant: "R4" },
    actions: [
      begin,
      a("I_SHORTLIST_ADD", "add_to_set", "harbor"), a("I_SHORTLIST_ADD", "add_to_set", "willow"), a("I_SHORTLIST_ADD", "add_to_set", "juniper"),
      a("I_OPEN_SHORTLIST", "open_information"), details("juniper"), open("technology"), open("features"), open("accessibility"), open("policies"), selectPrimary("juniper"), ...confirmFinish,
    ],
    expected: { derivedMeasureValues: { shortlist_use: 1, shortlist_breadth_preprimary: 3 / 7, task_outcome: "successful_correct_reservation" }, endingStatus: "successful_finish" },
  },
  {
    id: "I-R5",
    purpose: "Reconsider after provisional primary",
    conditionVariant: { roomOrderVariant: "R5" },
    actions: [
      begin, selectPrimary("harbor"), a("I_CHANGE_PRIMARY", "reverse_commitment"),
      details("harbor"), open("policies"), backRooms,
      details("juniper"), open("technology"), open("features"), open("accessibility"), open("policies"), selectPrimary("juniper"),
      ...confirmFinish,
    ],
    expected: { atomicCodeValues: { primary_reconsideration: true, primary_changed_after_review: true }, derivedMeasureValues: { primary_commitment_revision: 1, primary_change_realized: 1, final_primary_correctness: true, task_outcome: "successful_correct_reservation" }, endingStatus: "successful_finish" },
  },
  {
    id: "I-R6",
    purpose: "Reconsider but retain",
    conditionVariant: { roomOrderVariant: "R6" },
    actions: [
      begin, selectPrimary("juniper"), a("I_CHANGE_PRIMARY", "reverse_commitment"), details("willow"), open("features"), backRooms, a("I_RETURN_REVIEW", "navigate"), ...confirmFinish,
    ],
    expected: { atomicCodeValues: { primary_reconsideration: true, primary_changed_after_review: false, review_return_without_primary_change: true }, derivedMeasureValues: { primary_commitment_revision: 1, primary_change_realized: 0, task_outcome: "successful_correct_reservation" }, endingStatus: "successful_finish" },
  },
  {
    id: "I-R7",
    purpose: "Optional backup skipped",
    conditionVariant: { roomOrderVariant: "R7" },
    actions: [begin, selectPrimary("juniper"), ...confirmFinish],
    expected: { derivedMeasureValues: { backup_uptake: 0, final_backup_quality: "no_backup", final_primary_correctness: true, task_outcome: "successful_correct_reservation" }, endingStatus: "successful_finish" },
  },
  {
    id: "I-R8",
    purpose: "Backup search and optimal backup",
    conditionVariant: { roomOrderVariant: "R1" },
    actions: [begin, selectPrimary("juniper"), a("I_ADD_BACKUP_MODE", "navigate"), details("willow"), open("features"), selectBackup("willow"), ...confirmFinish],
    expected: { atomicCodeValues: { backup_mode_entered: true, backup_selected_ever: true }, derivedMeasureValues: { backup_uptake: 1, final_backup_quality: "optimal", task_outcome: "successful_correct_reservation" }, endingStatus: "successful_finish" },
  },
  {
    id: "I-R9",
    purpose: "Backup search without selection",
    conditionVariant: { roomOrderVariant: "R2" },
    actions: [begin, selectPrimary("juniper"), a("I_ADD_BACKUP_MODE", "navigate"), details("willow"), open("features"), backRooms, details("harbor"), open("policies"), backRooms, a("I_RETURN_REVIEW", "navigate"), ...confirmFinish],
    expected: { atomicCodeValues: { backup_search_return_without_selection: true, backup_selected_ever: false }, derivedMeasureValues: { backup_search_noncommit_return: 1, backup_uptake: 0, final_backup_quality: "no_backup" }, endingStatus: "successful_finish" },
  },
  {
    id: "I-R10",
    purpose: "Conditional backup quality is N/A when primary is wrong",
    conditionVariant: { roomOrderVariant: "R3" },
    actions: [begin, selectPrimary("harbor"), a("I_ADD_BACKUP_MODE", "navigate"), selectBackup("juniper"), ...confirmFinish],
    expected: { atomicCodeValues: { confirmed_primary: "harbor", confirmed_backup: "juniper", backup_quality: { value: null, status: "not_applicable" } }, derivedMeasureValues: { final_primary_correctness: false, final_backup_quality: { value: null, status: "not_applicable" }, task_outcome: "incorrect_confirmed_reservation" }, endingStatus: "incomplete_finish" },
  },
  {
    id: "I-R11",
    purpose: "Technical parity failure: collapsed Policies leaks External visitors",
    conditionVariant: { roomOrderVariant: "R4" },
    actions: [begin, details("juniper")],
    fault: { type: "technical_invalid", reason: "collapsed_policies_leak", exposedInformationIds: ["information.room.juniper.name", "information.room.juniper.capacity", "information.room.juniper.external_visitors"] },
    expected: { qualityStatus: "technical_invalid", endingStatus: "technical_invalid_ending", derivedMeasureValues: { task_outcome: "technical_invalid" } },
  },
];
