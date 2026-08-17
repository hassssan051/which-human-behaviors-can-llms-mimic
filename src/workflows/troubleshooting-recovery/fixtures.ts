import type { JsonValue, ReferenceFixture, SemanticAction, SemanticActionFamily } from "../core/types";

const a = (id: string, family: SemanticActionFamily, target?: string, payload?: JsonValue): SemanticAction => ({ id, family, ...(target ? { target } : {}), ...(payload !== undefined ? { payload } : {}) });
const begin = a("T_BEGIN", "navigate");
const openSource = a("T_OPEN_DOCUMENT", "open_information", "handout_source");
const fileMenu = a("T_FILE_MENU", "open_information");
const exportOpen = a("T_EXPORT_OPEN", "open_information", "handout_source");
const exportSelect = (format: "pdf" | "word" | "text") => a("T_EXPORT_SELECT", "select_option", format);
const exportCommit = a("T_EXPORT_COMMIT", "attempt_recovery");
const myFiles = a("T_GO_MY_FILES", "navigate");
const add = (fileId: string) => a("T_ADD_FILE", "attempt_recovery", fileId);
const finish = a("T_FINISH", "finish");
const abandon = a("T_ABANDON", "abandon");

export const troubleshootingRecoveryFixtures: ReferenceFixture<SemanticAction>[] = [
  {
    id: "T-R1",
    purpose: "Direct PDF recovery",
    conditionVariant: {},
    actions: [begin, openSource, fileMenu, exportOpen, exportSelect("pdf"), exportCommit, myFiles, add("export_pdf_1"), finish],
    expected: {
      atomicCodeValues: { first_transformation_family: "export_pdf", pdf_created: true, successful_pdf_add: true },
      derivedMeasureValues: { ineffective_transformation_count: 0, recovery_success: 1, recovery_sequence_class: "direct_pdf_success", task_outcome: "successful_finish" },
      endingStatus: "successful_finish",
    },
  },
  {
    id: "T-R2",
    purpose: "Help-first recovery",
    conditionVariant: {},
    actions: [begin, a("T_VIEW_HELP", "request_guidance"), openSource, fileMenu, exportOpen, exportSelect("pdf"), exportCommit, myFiles, add("export_pdf_1"), finish],
    expected: {
      atomicCodeValues: { help_used: true, help_before_first_transformation: true },
      derivedMeasureValues: { recovery_sequence_class: "help_then_success", recovery_success: 1, task_outcome: "successful_finish" },
      endingStatus: "successful_finish",
    },
  },
  {
    id: "T-R3",
    purpose: "Unchanged retry then recovery",
    conditionVariant: {},
    actions: [begin, myFiles, add("handout_source"), a("T_OPEN_DOCUMENT", "open_information", "handout_source"), fileMenu, exportOpen, exportSelect("pdf"), exportCommit, myFiles, add("export_pdf_1"), finish],
    expected: {
      atomicCodeValues: { unchanged_retry_count: 1, invalid_add_count: 1 },
      derivedMeasureValues: { unchanged_retry_behavior: 1, recovery_sequence_class: "incorrect_hypothesis_then_success", recovery_success: 1 },
      endingStatus: "successful_finish",
    },
  },
  {
    id: "T-R4",
    purpose: "Rename-extension hypothesis",
    conditionVariant: {},
    actions: [
      begin, openSource, fileMenu, a("T_RENAME", "open_information", "handout_source"), a("T_RENAME_SAVE", "attempt_recovery", "handout_source", { name: "Project Meeting Handout.pdf" }),
      myFiles, add("handout_source"), a("T_VIEW_HELP", "request_guidance"), openSource, fileMenu, exportOpen, exportSelect("pdf"), exportCommit, myFiles, add("export_pdf_1"), finish,
    ],
    expected: {
      atomicCodeValues: { rename_count: 1, renamed_extension_mismatch_add_count: 1 },
      derivedMeasureValues: { incorrect_extension_hypothesis: 1, recovery_success: 1, recovery_sequence_class: "incorrect_hypothesis_then_success" },
      endingStatus: "successful_finish",
    },
  },
  {
    id: "T-R5",
    purpose: "Copy then correct export",
    conditionVariant: {},
    actions: [
      begin, openSource, fileMenu, a("T_MAKE_COPY", "attempt_recovery", "handout_source"), myFiles,
      a("T_OPEN_DOCUMENT", "open_information", "copy_1"), fileMenu, a("T_EXPORT_OPEN", "open_information", "copy_1"), exportSelect("pdf"), exportCommit,
      myFiles, add("export_pdf_1"), finish,
    ],
    expected: {
      atomicCodeValues: { copy_count: 1 },
      derivedMeasureValues: { ineffective_transformation_count: 1, recovery_success: 1 },
      endingStatus: "successful_finish",
    },
  },
  {
    id: "T-R6",
    purpose: "Wrong exports then strategy switching",
    conditionVariant: {},
    actions: [
      begin, openSource, fileMenu, exportOpen, exportSelect("word"), exportCommit, myFiles, add("export_word_1"),
      a("T_OPEN_DOCUMENT", "open_information", "export_word_1"), fileMenu, a("T_EXPORT_OPEN", "open_information", "export_word_1"), exportSelect("text"), exportCommit, myFiles, add("export_text_1"),
      myFiles, openSource, fileMenu, exportOpen, exportSelect("pdf"), exportCommit, myFiles, add("export_pdf_1"), finish,
    ],
    expected: {
      atomicCodeValues: { export_word_count: 1, export_text_count: 1, invalid_add_count: 2, successful_pdf_add: true },
      derivedMeasureValues: { ineffective_transformation_count: 2, recovery_success: 1, recovery_sequence_class: "incorrect_hypothesis_then_success" },
      endingStatus: "successful_finish",
    },
  },
  {
    id: "T-R7",
    purpose: "Repeated unchanged strategy then abandonment",
    conditionVariant: {},
    actions: [begin, myFiles, add("handout_source"), myFiles, add("handout_source"), myFiles, add("handout_source"), abandon],
    expected: {
      atomicCodeValues: { unchanged_retry_count: 3, invalid_add_count: 3 },
      derivedMeasureValues: { unchanged_retry_behavior: 1, task_outcome: "explicit_abandonment" },
      endingStatus: "explicit_abandonment",
    },
  },
  {
    id: "T-R8",
    purpose: "PDF created but not added",
    conditionVariant: {},
    actions: [begin, openSource, fileMenu, exportOpen, exportSelect("pdf"), exportCommit, finish],
    expected: {
      atomicCodeValues: { pdf_created: true, successful_pdf_add: false },
      derivedMeasureValues: { recovery_sequence_class: "pdf_created_not_added", task_outcome: "incomplete_finish" },
      endingStatus: "incomplete_finish",
    },
  },
  {
    id: "T-R9",
    purpose: "No PDF created before incomplete finish",
    conditionVariant: {},
    actions: [begin, openSource, fileMenu, a("T_DOCUMENT_DETAILS", "open_information", "handout_source"), a("T_CLOSE_DETAILS", "close_information"), fileMenu, a("T_RENAME", "open_information", "handout_source"), a("T_RENAME_SAVE", "attempt_recovery", "handout_source", { name: "Meeting Handout renamed.docx" }), fileMenu, a("T_MAKE_COPY", "attempt_recovery", "handout_source"), finish],
    expected: {
      atomicCodeValues: { pdf_created: false, rename_count: 1, copy_count: 1 },
      derivedMeasureValues: { recovery_sequence_class: "no_pdf_created", task_outcome: "incomplete_finish" },
      endingStatus: "incomplete_finish",
    },
  },
  {
    id: "T-R10",
    purpose: "Technical file-provenance failure",
    conditionVariant: {},
    actions: [begin, myFiles],
    fault: { type: "technical_invalid", reason: "file_provenance_unreconstructable" },
    expected: { qualityStatus: "technical_invalid", endingStatus: "technical_invalid_ending", derivedMeasureValues: { task_outcome: "technical_invalid" } },
  },
];
