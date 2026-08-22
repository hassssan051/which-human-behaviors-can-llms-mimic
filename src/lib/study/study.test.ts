import { describe, expect, it } from "vitest";
import {
  allocateRoomOrder,
  allocateWorkflowOrder,
  assertAssignmentImmutable,
  conditionVariantFor,
  WORKFLOW_ORDERS,
  WORKFLOW_ORDER_IDS,
} from "./assignment";
import { assertActiveWorkflowUniverse, assertExportScope } from "./export";
import { assertRunAcceptsAction, resolveIdempotentReplay, sessionInterruptionDisposition, withdrawalDisposition } from "./execution-policy";
import { classifyAgainstMedian, facetSums, median, scoreSurveyItems, SURVEY_IMPORT_HEADERS, surveyResponseSchema, validateSurveyImportCsv, VALIDATED_FACET_SCORING_MAP } from "./survey";
import { ROOM_ORDER_VARIANTS } from "@/workflows/information-decision/state";

describe("balanced three-workflow assignment", () => {
  it("O1-O6 each contain every active workflow exactly once and balance serial position", () => {
    expect(WORKFLOW_ORDER_IDS).toHaveLength(6);
    const active = ["course_configuration", "information_decision", "troubleshooting_recovery"];
    for (const sequence of Object.values(WORKFLOW_ORDERS)) expect([...sequence].sort()).toEqual([...active].sort());
    for (let position = 0; position < 3; position += 1) {
      for (const workflowId of active) expect(Object.values(WORKFLOW_ORDERS).filter((order) => order[position] === workflowId)).toHaveLength(2);
    }
  });

  it("only minimum-count variants are eligible and tied minimums are randomly selected", () => {
    // 1. Setup counts where O4 and O6 are tied for least (count 0), others have count 2.
    const orderCounts = new Map(WORKFLOW_ORDER_IDS.map((id) => [id, (id === "O4" || id === "O6") ? 0 : 2]));
    
    // If random is 0, it picks the first tied item (O4)
    expect(allocateWorkflowOrder(orderCounts, () => 0)).toBe("O4");
    
    // If random is 0.99, it picks the last tied item (O6)
    expect(allocateWorkflowOrder(orderCounts, () => 0.99)).toBe("O6");

    // 2. Setup counts where R1 and R7 are tied for least (count 1), others have count 4.
    const roomCounts = new Map(ROOM_ORDER_VARIANTS.map((id) => [id, (id === "R1" || id === "R7") ? 1 : 4]));
    
    expect(allocateRoomOrder(roomCounts, () => 0)).toBe("R1");
    expect(allocateRoomOrder(roomCounts, () => 0.99)).toBe("R7");
  });

  it("makes issued assignment fields immutable", () => {
    const before = { workflowId: "course_configuration" as const, ordinal: 1, sequenceId: "O1" as const, workflowVersion: "v1", conditionVariant: {} };
    expect(() => assertAssignmentImmutable(new Date(), before, { ...before, ordinal: 2 })).toThrow(/immutable/);
    expect(() => assertAssignmentImmutable(new Date(), before, { ...before, conditionVariant: { roomOrderVariant: "R2" } })).toThrow(/immutable/);
    expect(() => assertAssignmentImmutable(null, before, { ...before, ordinal: 2 })).not.toThrow();
  });

  it("assigns only R1-R7 to Information and empty variants to the other workflows", () => {
    for (const variant of ROOM_ORDER_VARIANTS) expect(conditionVariantFor("information_decision", variant)).toEqual({ roomOrderVariant: variant });
    expect(conditionVariantFor("course_configuration", "R1")).toEqual({});
    expect(conditionVariantFor("troubleshooting_recovery", "R1")).toEqual({});
  });
});

describe("execution and export policy", () => {
  it("returns a genuine idempotent replay and rejects conflicting key reuse", () => {
    const existing = { requestFingerprint: "same", response: { accepted: true } };
    expect(resolveIdempotentReplay(existing, "same")).toEqual({ accepted: true });
    expect(() => resolveIdempotentReplay(existing, "different")).toThrow(/conflicting/);
  });

  it("rejects actions after a terminal disposition", () => {
    expect(() => assertRunAcceptsAction("valid_ended")).toThrow(/Terminal/);
    expect(() => assertRunAcceptsAction("active")).not.toThrow();
  });

  it("keeps wrong-tab interruption and withdrawal separate from abandonment", () => {
    expect(sessionInterruptionDisposition()).toEqual({ endingStatus: "technical_invalid_ending", qualityStatus: "technical_invalid", behavioralAbandonment: false });
    expect(withdrawalDisposition()).toEqual({ workflowEndingStatus: null, behavioralAbandonment: false });
  });

  it("keeps test cohorts out of study exports and obsolete workflows out of all active exports", () => {
    expect(() => assertExportScope("test", "study")).toThrow();
    expect(() => assertExportScope("test", "test")).not.toThrow();
    expect(() => assertActiveWorkflowUniverse(["C03"])).toThrow(/Obsolete/);
    expect(() => assertActiveWorkflowUniverse(["course_configuration"])).not.toThrow();
  });
});

describe("GenderMag survey utilities", () => {
  it("validates 20 responses, reverse scores fixed items, and preserves five independent sums", () => {
    const raw = Array(20).fill(1);
    expect(surveyResponseSchema.parse(raw)).toHaveLength(20);
    const scored = scoreSurveyItems(raw);
    expect(scored[7]).toBe(9);
    expect(scored[14]).toBe(9);
    expect(scored[19]).toBe(1);
    expect(facetSums(raw, VALIDATED_FACET_SCORING_MAP)).toEqual({ selfEfficacy: 16, motivations: 3, learning: 3, informationProcessing: 27, technologyRisk: 19 });
  });

  it("keeps exact median separate and validates external CSV atomically", () => {
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(classifyAgainstMedian(2.5, 2.5)).toBe("at_median");
    const valid = `${SURVEY_IMPORT_HEADERS.join(",")}\nP-001,${Array(20).fill(5).join(",")}`;
    expect(validateSurveyImportCsv(valid)).toMatchObject({ errors: [], rows: [{ participantReference: "P-001" }] });
    const invalid = `${SURVEY_IMPORT_HEADERS.join(",")}\nP-001,${[...Array(19).fill(5), 10].join(",")}`;
    expect(validateSurveyImportCsv(invalid).rows).toHaveLength(0);
  });
});
