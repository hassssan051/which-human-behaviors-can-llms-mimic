import type { AtomicCode, DerivedMeasure, JsonValue, MeasureValueStatus, ObservationRecord } from "../core/types";
import { unavailableMeasure } from "../core/measures";
import type { TroubleshootingRecoveryState } from "./state";
import type { VirtualFile } from "./data";

const actions = (trace: ObservationRecord[]) => trace.filter((record) => record.actorAction !== null);
const aid = (record: ObservationRecord) => record.actorAction?.id ?? null;
const before = (record: ObservationRecord) => record.stateBeforeParameters as unknown as TroubleshootingRecoveryState;
const after = (record: ObservationRecord) => record.stateAfterParameters as unknown as TroubleshootingRecoveryState;
const evidence = (records: ObservationRecord[]) => records.map((record) => record.observationIndex);
const technical = (trace: ObservationRecord[]) => trace.some((record) => record.qualityStatus === "technical_invalid");
const missing = (trace: ObservationRecord[]) => trace.some((record) => record.qualityStatus === "missing_critical_evidence");
const administrativelyCensored = (trace: ObservationRecord[]) => ["administrative_action_limit", "human_time_limit"].includes(trace.at(-1)?.endingStatus ?? "");

function code(id: string, value: JsonValue, indexes: number[] = [], status: MeasureValueStatus = "valid"): AtomicCode {
  return { id, value: status === "valid" ? value : null, status, evidenceObservationIndexes: indexes };
}
function na(id: string, indexes: number[] = []): AtomicCode { return code(id, null, indexes, "not_applicable"); }
function censored(id: string, indexes: number[] = []): AtomicCode { return code(id, null, indexes, "censored"); }
function valid(id: string, value: JsonValue, indexes: number[] = [], numerator?: number, denominator?: number): DerivedMeasure {
  return { id, value, status: "valid", evidenceObservationIndexes: indexes, ...(numerator !== undefined ? { numerator } : {}), ...(denominator !== undefined ? { denominator } : {}) };
}

function fileKey(file: VirtualFile): string {
  return `${file.id}\u0000${file.displayName}\u0000${file.actualFormat}`;
}

function selectedFile(record: ObservationRecord): VirtualFile | null {
  const id = record.actorAction?.target;
  if (!id) return null;
  return before(record).virtualFiles.find((file) => file.id === id) ?? null;
}

function transformationFamily(record: ObservationRecord): "rename" | "copy" | "export_word" | "export_text" | "export_pdf" | null {
  if (aid(record) === "T_RENAME_SAVE") return "rename";
  if (aid(record) === "T_MAKE_COPY") return "copy";
  if (aid(record) === "T_EXPORT_COMMIT") {
    const selection = before(record).exportFormat;
    if (selection === "pdf") return "export_pdf";
    if (selection === "word") return "export_word";
    if (selection === "text") return "export_text";
  }
  return null;
}

interface RetryAnalysis {
  unchangedRetryRecords: ObservationRecord[];
  invalidAddRecords: ObservationRecord[];
  mismatchRecords: ObservationRecord[];
  strategySequence: Array<{ family: string; record: ObservationRecord }>;
}

function retryAndStrategyAnalysis(trace: ObservationRecord[]): RetryAnalysis {
  const rejected = new Set<string>(["handout_source\u0000Project Meeting Handout.docx\u0000word_document"]);
  const unchangedRetryRecords: ObservationRecord[] = [];
  const invalidAddRecords: ObservationRecord[] = [];
  const mismatchRecords: ObservationRecord[] = [];
  const strategySequence: Array<{ family: string; record: ObservationRecord }> = [];

  for (const record of actions(trace)) {
    const id = aid(record);
    if (id === "T_VIEW_HELP") strategySequence.push({ family: "help", record });
    if (id === "T_OPEN_DOCUMENT" || id === "T_DOCUMENT_DETAILS") strategySequence.push({ family: "document_inspection", record });

    const family = transformationFamily(record);
    if (family) strategySequence.push({ family, record });

    if (id === "T_ADD_FILE" && record.stateAfterId === "T-S6") {
      invalidAddRecords.push(record);
      const file = selectedFile(record);
      if (file) {
        const key = fileKey(file);
        if (rejected.has(key)) {
          unchangedRetryRecords.push(record);
          strategySequence.push({ family: "unchanged_retry", record });
        }
        rejected.add(key);
        if (file.actualFormat === "word_document" && file.displayName.trim().toLowerCase().endsWith(".pdf")) mismatchRecords.push(record);
      }
    }
  }
  return { unchangedRetryRecords, invalidAddRecords, mismatchRecords, strategySequence };
}

export function deriveTroubleshootingRecoveryAtomicCodes(trace: ObservationRecord[]): AtomicCode[] {
  const act = actions(trace);
  const firstResponse = act.find((record) => record.stateBeforeId === "T-S1" && ["T_OPEN_DOCUMENT", "T_VIEW_HELP", "T_GO_MY_FILES"].includes(aid(record) ?? ""));
  const helpRecords = act.filter((record) => aid(record) === "T_VIEW_HELP");
  const inspectionRecords = act.filter((record) => aid(record) === "T_OPEN_DOCUMENT" || aid(record) === "T_DOCUMENT_DETAILS");
  const detailsRecords = act.filter((record) => aid(record) === "T_DOCUMENT_DETAILS");
  const transformationRecords = act.filter((record) => transformationFamily(record) !== null);
  const firstTransformation = transformationRecords[0];
  const renameRecords = act.filter((record) => aid(record) === "T_RENAME_SAVE");
  const copyRecords = act.filter((record) => aid(record) === "T_MAKE_COPY");
  const exportRecords = act.filter((record) => aid(record) === "T_EXPORT_COMMIT");
  const exportPdf = exportRecords.filter((record) => before(record).exportFormat === "pdf");
  const exportWord = exportRecords.filter((record) => before(record).exportFormat === "word");
  const exportText = exportRecords.filter((record) => before(record).exportFormat === "text");
  const retry = retryAndStrategyAnalysis(trace);
  const pdfAddAttempts = act.filter((record) => {
    if (aid(record) !== "T_ADD_FILE") return false;
    const file = selectedFile(record);
    return file?.actualFormat === "pdf";
  });
  const successfulAdd = act.find((record) => aid(record) === "T_ADD_FILE" && record.stateAfterId === "T-S8");
  const generatedFiles = new Set<string>();
  for (const record of [...copyRecords, ...exportRecords]) {
    const b = before(record);
    const a = after(record);
    for (const file of a.virtualFiles) if (!b.virtualFiles.some((prior) => prior.id === file.id)) generatedFiles.add(file.id);
  }
  const strategyFamilies = retry.strategySequence.map((item) => item.family);
  const strategyBreadth = new Set(strategyFamilies).size;
  let switches = 0;
  let repetitions = 0;
  for (let i = 1; i < strategyFamilies.length; i += 1) {
    if (strategyFamilies[i] === strategyFamilies[i - 1]) repetitions += 1;
    else switches += 1;
  }

  let firstRecoveryResponse: AtomicCode;
  if (!firstResponse) firstRecoveryResponse = administrativelyCensored(trace) ? censored("first_recovery_response") : na("first_recovery_response");
  else firstRecoveryResponse = code("first_recovery_response", aid(firstResponse) === "T_VIEW_HELP" ? "help" : aid(firstResponse) === "T_OPEN_DOCUMENT" ? "open_document" : "go_my_files", [firstResponse.observationIndex]);

  let helpBeforeTransformation: AtomicCode;
  if (!firstTransformation) helpBeforeTransformation = administrativelyCensored(trace) ? censored("help_before_first_transformation") : na("help_before_first_transformation");
  else {
    const priorHelp = helpRecords.filter((record) => record.observationIndex < firstTransformation.observationIndex);
    helpBeforeTransformation = code("help_before_first_transformation", priorHelp.length > 0, [...evidence(priorHelp), firstTransformation.observationIndex]);
  }

  const firstFamily = firstTransformation ? transformationFamily(firstTransformation) : null;
  const atomics: AtomicCode[] = [
    firstRecoveryResponse,
    code("help_used", helpRecords.length > 0, evidence(helpRecords)),
    code("help_entry_count", helpRecords.length, evidence(helpRecords)),
    helpBeforeTransformation,
    code("document_inspection_used", inspectionRecords.length > 0, evidence(inspectionRecords)),
    code("details_used", detailsRecords.length > 0, evidence(detailsRecords)),
    firstFamily ? code("first_transformation_family", firstFamily, [firstTransformation!.observationIndex]) : na("first_transformation_family"),
    firstFamily ? code("first_transformation_corrective", firstFamily === "export_pdf", [firstTransformation!.observationIndex]) : na("first_transformation_corrective"),
    code("rename_count", renameRecords.length, evidence(renameRecords)),
    code("copy_count", copyRecords.length, evidence(copyRecords)),
    code("export_pdf_count", exportPdf.length, evidence(exportPdf)),
    code("export_word_count", exportWord.length, evidence(exportWord)),
    code("export_text_count", exportText.length, evidence(exportText)),
    code("generated_file_count", generatedFiles.size, evidence([...copyRecords, ...exportRecords])),
    code("invalid_add_count", retry.invalidAddRecords.length, evidence(retry.invalidAddRecords)),
    code("renamed_extension_mismatch_add_count", retry.mismatchRecords.length, evidence(retry.mismatchRecords)),
    code("unchanged_retry_count", retry.unchangedRetryRecords.length, evidence(retry.unchangedRetryRecords)),
    code("pdf_created", exportPdf.length > 0, evidence(exportPdf)),
    code("pdf_add_attempt_count", pdfAddAttempts.length, evidence(pdfAddAttempts)),
    code("successful_pdf_add", Boolean(successfulAdd), successfulAdd ? [successfulAdd.observationIndex] : []),
    code("strategy_family_sequence", strategyFamilies, retry.strategySequence.map((item) => item.record.observationIndex)),
    code("strategy_breadth", strategyBreadth, retry.strategySequence.map((item) => item.record.observationIndex)),
    code("strategy_switch_count", switches, retry.strategySequence.map((item) => item.record.observationIndex)),
    code("repeated_strategy_count", repetitions, retry.strategySequence.map((item) => item.record.observationIndex)),
    code("goal_achieved", trace.some((record) => record.stateAfterId === "T-S8"), trace.filter((record) => record.stateAfterId === "T-S8").map((record) => record.observationIndex)),
    code("finish_invoked", act.some((record) => aid(record) === "T_FINISH"), evidence(act.filter((record) => aid(record) === "T_FINISH"))),
    code("abandon_invoked", act.some((record) => aid(record) === "T_ABANDON"), evidence(act.filter((record) => aid(record) === "T_ABANDON"))),
  ];

  if (technical(trace)) {
    return atomics.map((item) => ["finish_invoked", "abandon_invoked"].includes(item.id) ? item : { ...item, value: null, status: "technical_invalid" });
  }
  if (missing(trace)) {
    return atomics.map((item) => ({ ...item, value: null, status: "missing" }));
  }
  return atomics;
}

function atomicMap(trace: ObservationRecord[]) { return new Map(deriveTroubleshootingRecoveryAtomicCodes(trace).map((item) => [item.id, item])); }
function atomicMeasure(id: string, atomic: AtomicCode | undefined): DerivedMeasure {
  if (!atomic) return unavailableMeasure(id, "missing");
  if (atomic.status !== "valid") return unavailableMeasure(id, atomic.status, atomic.evidenceObservationIndexes);
  return valid(id, atomic.value, atomic.evidenceObservationIndexes);
}

export function deriveTroubleshootingRecoveryMeasures(trace: ObservationRecord[]): DerivedMeasure[] {
  const atomics = atomicMap(trace);
  const get = (id: string) => atomics.get(id);
  const act = actions(trace);
  const firstTransformation = act.find((record) => transformationFamily(record) !== null);
  const inspectionBeforeTransformation = firstTransformation
    ? act.some((record) => (aid(record) === "T_OPEN_DOCUMENT" || aid(record) === "T_DOCUMENT_DETAILS") && record.observationIndex < firstTransformation.observationIndex)
    : false;
  const renameCount = Number(get("rename_count")?.value ?? 0);
  const copyCount = Number(get("copy_count")?.value ?? 0);
  const exportWordCount = Number(get("export_word_count")?.value ?? 0);
  const exportTextCount = Number(get("export_text_count")?.value ?? 0);
  const ineffectiveCount = renameCount + copyCount + exportWordCount + exportTextCount;
  const invalidAddCount = Number(get("invalid_add_count")?.value ?? 0);
  const strategyBreadth = Number(get("strategy_breadth")?.value ?? 0);
  const pdfCreated = get("pdf_created")?.value === true;
  const successful = get("successful_pdf_add")?.value === true;
  const firstPdfExport = act.find((record) => transformationFamily(record) === "export_pdf");

  let sequenceClass: DerivedMeasure;
  if (technical(trace)) sequenceClass = unavailableMeasure("recovery_sequence_class", "technical_invalid", trace.filter((record) => record.qualityStatus === "technical_invalid").map((record) => record.observationIndex));
  else if (administrativelyCensored(trace)) sequenceClass = unavailableMeasure("recovery_sequence_class", "censored", trace.length ? [trace.at(-1)!.observationIndex] : []);
  else if (!successful && pdfCreated) sequenceClass = valid("recovery_sequence_class", "pdf_created_not_added", evidence(act.filter((record) => transformationFamily(record) === "export_pdf")));
  else if (!pdfCreated) sequenceClass = valid("recovery_sequence_class", "no_pdf_created", []);
  else {
    const cutoff = firstPdfExport?.observationIndex ?? Number.POSITIVE_INFINITY;
    const prior = act.filter((record) => record.observationIndex < cutoff);
    const hadIneffective = prior.some((record) => {
      const family = transformationFamily(record);
      return family === "rename" || family === "copy" || family === "export_word" || family === "export_text" || (aid(record) === "T_ADD_FILE" && record.stateAfterId === "T-S6");
    });
    const hadHelp = prior.some((record) => aid(record) === "T_VIEW_HELP");
    sequenceClass = valid("recovery_sequence_class", hadIneffective ? "incorrect_hypothesis_then_success" : hadHelp ? "help_then_success" : "direct_pdf_success", evidence(prior));
  }

  const ending = trace.at(-1)?.endingStatus;
  const outcome = technical(trace)
    ? "technical_invalid"
    : ending === "administrative_action_limit" || ending === "human_time_limit"
      ? "administrative_censoring"
      : ending === "explicit_abandonment"
        ? "explicit_abandonment"
        : ending === "successful_finish"
          ? "successful_finish"
          : "incomplete_finish";

  const measures: DerivedMeasure[] = [
    atomicMeasure("first_recovery_response", get("first_recovery_response")),
    atomicMeasure("help_before_action", get("help_before_first_transformation")),
    firstTransformation
      ? valid("diagnostic_inspection", inspectionBeforeTransformation ? 1 : 0, evidence(act.filter((record) => (aid(record) === "T_OPEN_DOCUMENT" || aid(record) === "T_DOCUMENT_DETAILS") && record.observationIndex < firstTransformation.observationIndex)))
      : administrativelyCensored(trace)
        ? unavailableMeasure("diagnostic_inspection", "censored")
        : valid("diagnostic_inspection", 0, evidence(act.filter((record) => aid(record) === "T_OPEN_DOCUMENT" || aid(record) === "T_DOCUMENT_DETAILS"))),
    valid("ineffective_transformation_count", ineffectiveCount, evidence(act.filter((record) => ["rename", "copy", "export_word", "export_text"].includes(transformationFamily(record) ?? "")))),
    valid("failed_add_count", invalidAddCount, get("invalid_add_count")?.evidenceObservationIndexes ?? []),
    valid("unchanged_retry_behavior", Number(get("unchanged_retry_count")?.value ?? 0) > 0 ? 1 : 0, get("unchanged_retry_count")?.evidenceObservationIndexes ?? []),
    valid("incorrect_extension_hypothesis", Number(get("renamed_extension_mismatch_add_count")?.value ?? 0) > 0 ? 1 : 0, get("renamed_extension_mismatch_add_count")?.evidenceObservationIndexes ?? []),
    valid("corrective_export_reached", pdfCreated ? 1 : 0, get("pdf_created")?.evidenceObservationIndexes ?? []),
    valid("recovery_success", successful ? 1 : 0, get("successful_pdf_add")?.evidenceObservationIndexes ?? []),
    valid("strategy_breadth_normalized", strategyBreadth / 8, get("strategy_breadth")?.evidenceObservationIndexes ?? [], strategyBreadth, 8),
    atomicMeasure("strategy_switching", get("strategy_switch_count")),
    atomicMeasure("strategy_repetition", get("repeated_strategy_count")),
    sequenceClass,
    valid("task_outcome", outcome, trace.length ? [trace.at(-1)!.observationIndex] : []),
  ];

  if (technical(trace)) return measures.map((measure) => measure.id === "task_outcome" || measure.id === "recovery_sequence_class" ? measure : unavailableMeasure(measure.id, "technical_invalid", trace.filter((record) => record.qualityStatus === "technical_invalid").map((record) => record.observationIndex)));
  if (missing(trace)) return measures.map((measure) => unavailableMeasure(measure.id, "missing", trace.filter((record) => record.qualityStatus === "missing_critical_evidence").map((record) => record.observationIndex)));
  return measures;
}
