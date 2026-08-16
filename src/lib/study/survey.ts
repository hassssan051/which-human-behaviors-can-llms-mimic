import { z } from "zod";

export const surveyResponseSchema = z.array(z.number().int().min(1).max(9)).length(20);
export type SurveyResponses = z.infer<typeof surveyResponseSchema>;

// Published numbered questions 2 and 9–13. Q1 has seven sub-items, so their
// zero-based positions in the flattened 20-response vector are 7 and 14–18.
export const REVERSE_SCORED_ITEM_INDEXES = [7, 14, 15, 16, 17, 18] as const;

export function reverseScore(response: number) {
  return 10 - response;
}

export function scoreSurveyItems(input: unknown): number[] {
  const responses = surveyResponseSchema.parse(input);
  const reversed = new Set<number>(REVERSE_SCORED_ITEM_INDEXES);
  return responses.map((response, index) => reversed.has(index) ? reverseScore(response) : response);
}

export interface FacetScoringMap {
  selfEfficacy: number[];
  motivations: number[];
  learning: number[];
  informationProcessing: number[];
  technologyRisk: number[];
}

// Flattened order is Q1a–Q1g, then Q2–Q14. This mapping follows the validated
// survey's published facet grouping; it is separate from participant-visible wording.
export const VALIDATED_FACET_SCORING_MAP: FacetScoringMap = {
  selfEfficacy: [0, 1, 2, 3, 4, 5, 6, 7],
  motivations: [8, 9, 10],
  learning: [11, 12, 13],
  informationProcessing: [14, 15, 16],
  technologyRisk: [17, 18, 19],
};

export type FacetSums = Record<keyof FacetScoringMap, number>;

export function facetSums(input: unknown, map: FacetScoringMap): FacetSums {
  const scored = scoreSurveyItems(input);
  const sum = (indexes: number[]) => indexes.reduce((total, index) => {
    if (!Number.isInteger(index) || index < 0 || index >= scored.length) throw new Error(`Invalid survey item index ${index}`);
    return total + scored[index];
  }, 0);
  return {
    selfEfficacy: sum(map.selfEfficacy),
    motivations: sum(map.motivations),
    learning: sum(map.learning),
    informationProcessing: sum(map.informationProcessing),
    technologyRisk: sum(map.technologyRisk),
  };
}

export type MedianClassification = "below_median" | "at_median" | "above_median";
export function classifyAgainstMedian(value: number, median: number): MedianClassification {
  if (value < median) return "below_median";
  if (value > median) return "above_median";
  return "at_median";
}

export function median(values: number[]): number {
  if (!values.length) throw new Error("Cannot calculate a cohort median without values");
  const ordered = [...values].sort((a, b) => a - b);
  const middle = Math.floor(ordered.length / 2);
  return ordered.length % 2 ? ordered[middle] : (ordered[middle - 1] + ordered[middle]) / 2;
}

export const SURVEY_IMPORT_HEADERS = [
  "participant_reference",
  ...Array.from({ length: 20 }, (_, index) => `item_${String(index + 1).padStart(2, "0")}`),
];

export interface SurveyImportRow {
  participantReference: string;
  responses: SurveyResponses;
  sums: FacetSums;
}

export interface SurveyImportValidation {
  rows: SurveyImportRow[];
  errors: string[];
}

export function validateSurveyImportCsv(csv: string): SurveyImportValidation {
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim().length);
  if (!lines.length) return { rows: [], errors: ["CSV is empty"] };
  const headers = lines[0].split(",").map((value) => value.trim());
  if (JSON.stringify(headers) !== JSON.stringify(SURVEY_IMPORT_HEADERS)) {
    return { rows: [], errors: [`Headers must be exactly: ${SURVEY_IMPORT_HEADERS.join(",")}`] };
  }
  const rows: SurveyImportRow[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  lines.slice(1).forEach((line, rowIndex) => {
    const values = line.split(",").map((value) => value.trim());
    const reference = values[0];
    if (values.length !== 21) { errors.push(`Row ${rowIndex + 2}: expected 21 columns`); return; }
    if (!reference) { errors.push(`Row ${rowIndex + 2}: participant_reference is required`); return; }
    if (seen.has(reference)) { errors.push(`Row ${rowIndex + 2}: duplicate participant_reference ${reference}`); return; }
    seen.add(reference);
    const parsed = surveyResponseSchema.safeParse(values.slice(1).map(Number));
    if (!parsed.success) { errors.push(`Row ${rowIndex + 2}: all 20 responses must be integers from 1 through 9`); return; }
    rows.push({ participantReference: reference, responses: parsed.data, sums: facetSums(parsed.data, VALIDATED_FACET_SCORING_MAP) });
  });
  return { rows, errors };
}
