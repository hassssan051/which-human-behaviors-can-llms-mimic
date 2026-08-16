import { describe, expect, it } from "vitest";
import { leastUsedAssignment, WILLIAMS_SEQUENCES } from "./assignment";
import { classifyAgainstMedian, facetSums, median, scoreSurveyItems, SURVEY_IMPORT_HEADERS, surveyResponseSchema, validateSurveyImportCsv, VALIDATED_FACET_SCORING_MAP } from "./survey";

describe("study protocol utilities", () => {
  it("contains the frozen six-sequence Williams schedule", () => {
    expect(Object.keys(WILLIAMS_SEQUENCES)).toHaveLength(6);
    for (const sequence of Object.values(WILLIAMS_SEQUENCES)) expect(new Set(sequence).size).toBe(6);
  });

  it("selects least-used sequence then least-used valid variant", () => {
    const result = leastUsedAssignment([
      { id: "a", sequenceId: "W1", variantKey: "x", sequenceUseCount: 3, variantUseCount: 0, valid: true },
      { id: "b", sequenceId: "W2", variantKey: "x", sequenceUseCount: 2, variantUseCount: 4, valid: true },
      { id: "c", sequenceId: "W3", variantKey: "x", sequenceUseCount: 2, variantUseCount: 1, valid: true },
      { id: "d", sequenceId: "W4", variantKey: "x", sequenceUseCount: 0, variantUseCount: 0, valid: false },
    ], () => 0);
    expect(result.id).toBe("c");
  });

  it("validates 20 survey responses and applies published reverse scoring", () => {
    const raw = Array(20).fill(1);
    expect(surveyResponseSchema.parse(raw)).toHaveLength(20);
    const scored = scoreSurveyItems(raw);
    expect(scored[7]).toBe(9);
    expect(scored[14]).toBe(9);
    expect(scored[19]).toBe(1);
    expect(() => surveyResponseSchema.parse([...raw.slice(0, 19), 10])).toThrow();
  });

  it("retains exact median as a separate classification", () => {
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(classifyAgainstMedian(2.5, 2.5)).toBe("at_median");
  });

  it("uses the validated five-facet item map without producing an overall score", () => {
    const sums = facetSums(Array(20).fill(1), VALIDATED_FACET_SCORING_MAP);
    expect(sums).toEqual({ selfEfficacy: 16, motivations: 3, learning: 3, informationProcessing: 27, technologyRisk: 19 });
    expect(Object.keys(sums)).toHaveLength(5);
  });

  it("validates external survey CSV atomically before import", () => {
    const valid = `${SURVEY_IMPORT_HEADERS.join(",")}\nP-001,${Array(20).fill(5).join(",")}`;
    expect(validateSurveyImportCsv(valid)).toMatchObject({ errors: [], rows: [{ participantReference: "P-001" }] });
    const invalid = `${SURVEY_IMPORT_HEADERS.join(",")}\nP-001,${[...Array(19).fill(5), 10].join(",")}`;
    expect(validateSurveyImportCsv(invalid).errors).toHaveLength(1);
    expect(validateSurveyImportCsv(invalid).rows).toHaveLength(0);
  });
});
