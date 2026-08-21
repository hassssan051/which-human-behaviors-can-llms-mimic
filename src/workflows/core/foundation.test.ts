import { describe, expect, it } from "vitest";
import { finishEnding, isBehavioralEnding } from "./endings";
import { deriveExposureSummaries } from "./exposure";
import { executeReferenceFixture } from "./fixtures";
import { validMeasure, unavailableMeasure } from "./measures";
import { assertManifestConformance, createObservation, validateObservationSequence } from "./observation";
import { getWorkflowModule, isWorkflowId, workflowRegistry } from "./registry";
import { actionableIds, assertAcceptedPresentationReceipt, representationEvidenceId, validateActionAgainstPresentation, validatePresentationReceipt } from "./representation";
import { executeSyntheticFixture, syntheticFixtureModule } from "./synthetic-fixture";
import { WORKFLOW_IDS, type ObservationRecord, type Presentation, type ReferenceFixture } from "./types";
import { assertCourseCondition } from "../course-configuration/state";
import { informationRoomOrderVariant, ROOM_ORDERS, ROOM_ORDER_VARIANTS } from "../information-decision/state";
import { assertTroubleshootingCondition } from "../troubleshooting-recovery/state";

const presentation: Presentation = {
  id: "p1",
  workflowId: "course_configuration",
  workflowVersion: "v1",
  observationSchemaVersion: "s1",
  representationVersion: "r1",
  stateId: "state",
  stateParameters: { stateId: "state" },
  conditionVariant: {},
  displayOrder: [],
  exposedInformationIds: ["visible"],
  actions: [
    { id: "enabled", family: "navigate", label: "Enabled", target: "right", existsInState: true, exposed: true, enabled: true },
    { id: "disabled", family: "navigate", label: "Disabled", existsInState: true, exposed: true, enabled: false },
  ],
  viewModel: {},
};

describe("workflow universe and registry", () => {
  it("contains exactly the three active workflow IDs", () => {
    expect(WORKFLOW_IDS).toEqual(["course_configuration", "information_decision", "troubleshooting_recovery"]);
    expect([...workflowRegistry.keys()]).toEqual(WORKFLOW_IDS);
  });

  it("rejects old and unknown workflow IDs", () => {
    for (const id of ["C03", "C04", "C08", "C18", "C19", "C20", "unknown"]) expect(isWorkflowId(id)).toBe(false);
    expect(() => getWorkflowModule("C03")).toThrow(/Unknown/);
  });

  it("registers all three frozen workflows as conformance-ready implementations", () => {
    for (const id of WORKFLOW_IDS) {
      expect(getWorkflowModule(id).metadata.implementationStatus).toBe(
        "conformance_ready",
      );
    }
  });
});

describe("condition variants", () => {
  it("validates the seven frozen cyclic room orders", () => {
    expect(ROOM_ORDER_VARIANTS).toHaveLength(7);
    for (const variant of ROOM_ORDER_VARIANTS) {
      expect(informationRoomOrderVariant({ roomOrderVariant: variant })).toBe(variant);
      expect(new Set(ROOM_ORDERS[variant])).toHaveLength(7);
    }
  });

  it("rejects invented Course and Troubleshooting conditions", () => {
    expect(() => assertCourseCondition({ invented: true })).toThrow();
    expect(() => assertTroubleshootingCondition({ invented: true })).toThrow();
    expect(() => assertCourseCondition({})).not.toThrow();
    expect(() => assertTroubleshootingCondition({})).not.toThrow();
  });
});

describe("presentation and representation contract", () => {
  it("requires a current accepted receipt with exactly represented information and actions", () => {
    const receipt = {
      presentationId: "p1",
      renderedSemanticInformationIds: ["visible"],
      renderedSemanticActionIds: ["enabled"],
      viewport: { width: 1280, height: 800 },
      clientMonotonicTimestamp: 1,
      tabNonce: "x".repeat(32),
    };
    expect(actionableIds(presentation.actions)).toEqual(["enabled"]);
    expect(validatePresentationReceipt(presentation, receipt)).toEqual([]);
    expect(validatePresentationReceipt(presentation, { ...receipt, presentationId: "stale" })).toContain("Stale presentation receipt");
    expect(validatePresentationReceipt(presentation, { ...receipt, renderedSemanticInformationIds: [] })).toContain("Rendered information does not match the canonical presentation");
    expect(() => assertAcceptedPresentationReceipt(null)).toThrow(/required/);
    expect(() => assertAcceptedPresentationReceipt("receipt-1")).not.toThrow();
  });

  it("rejects missing, disabled, and wrong-target actions", () => {
    expect(() => validateActionAgainstPresentation(presentation, { id: "missing" })).toThrow(/not present/);
    expect(() => validateActionAgainstPresentation(presentation, { id: "disabled" })).toThrow(/not currently actionable/);
    expect(() => validateActionAgainstPresentation(presentation, { id: "enabled", target: "wrong" })).toThrow(/target/);
    expect(validateActionAgainstPresentation(presentation, { id: "enabled", target: "right" }).family).toBe("navigate");
  });

  it("links accepted actions to stable human representation evidence", () => {
    expect(representationEvidenceId("p1", "receipt-1")).toBe("human:p1:receipt-1");
  });
});

describe("observation, exposure, endings, and values", () => {
  const state = { stateId: "state" };
  const observation = createObservation({
    runId: "run",
    workflowId: "course_configuration",
    observationIndex: 1,
    stateBefore: state,
    stateAfter: state,
    presentation,
    availableInformationIds: ["visible"],
    representationEvidenceId: "human:p1:r1",
    actorAction: null,
    systemEvents: [],
    beforeStatus: { goalCurrent: false, commitmentState: null },
    afterStatus: { goalCurrent: false, commitmentState: null },
    goalAchievedEverBefore: false,
  });

  it("requires strict monotonic observation indexes", () => {
    expect(validateObservationSequence([observation])).toEqual([]);
    expect(validateObservationSequence([{ ...observation, observationIndex: 2 }])).toHaveLength(1);
  });

  it("rejects undeclared available information, non-available exposure, and available actions", () => {
    const manifest = { stateIds: ["state"], informationUnitIds: ["visible"], actionIds: ["enabled"], systemEventIds: [] };
    expect(() => assertManifestConformance({ ...observation, exposedInformationIds: ["hidden"] }, manifest)).toThrow(/information/);
    expect(() => assertManifestConformance({ ...observation, availableInformationIds: ["hidden"] }, manifest)).toThrow(/undeclared available information/);
    expect(() => assertManifestConformance({ ...observation, exposedInformationIds: ["visible"], availableInformationIds: [] }, manifest)).toThrow(/Exposed information must also be currently available/);
    expect(() => assertManifestConformance({ ...observation, availableActionIds: ["undeclared"] }, manifest)).toThrow(/available action/);
  });

  it("retains goal-achieved-ever after the current goal is later false", () => {
    const achieved = createObservation({
      runId: "run",
      workflowId: "course_configuration",
      observationIndex: 2,
      stateBefore: state,
      stateAfter: state,
      presentation,
      availableInformationIds: ["visible"],
      representationEvidenceId: "human:p1:r1",
      actorAction: null,
      systemEvents: [],
      beforeStatus: { goalCurrent: true, commitmentState: null },
      afterStatus: { goalCurrent: false, commitmentState: null },
      goalAchievedEverBefore: true,
    });
    expect(achieved.goalAchievedEverAfter).toBe(true);
  });

  it("derives all four run-summary exposure statuses from recorded availability", () => {
    const availableOnly: ObservationRecord = { ...observation, exposedInformationIds: [], availableInformationIds: ["hidden"] };
    const current: ObservationRecord = { ...observation, exposedInformationIds: ["visible"], availableInformationIds: ["visible"] };
    const previous: ObservationRecord = { ...current, observationIndex: 2, exposedInformationIds: [], availableInformationIds: [] };
    expect(deriveExposureSummaries([availableOnly], ["hidden"])[0]).toMatchObject({ status: "available_not_exposed", currentlyAvailable: true, everAvailable: true, firstAvailabilityIndex: 1, lastAvailabilityIndex: 1, availabilityCount: 1, availabilityIndexes: [1], exposureCount: 0 });
    expect(deriveExposureSummaries([current], ["visible"])[0]).toMatchObject({ status: "exposed_current", currentlyAvailable: true, everAvailable: true, exposureCount: 1 });
    expect(deriveExposureSummaries([current, previous], ["visible"])[0]).toMatchObject({ status: "exposed_previous", currentlyAvailable: false, everAvailable: true, firstExposureIndex: 1, lastExposureIndex: 1 });
    expect(deriveExposureSummaries([availableOnly], ["never"])[0]).toMatchObject({ status: "never_available", currentlyAvailable: false, everAvailable: false, availabilityCount: 0, exposureCount: 0 });
  });

  it("keeps successful, incomplete, abandonment, administrative, and technical endings distinct", () => {
    expect(finishEnding(true)).toBe("successful_finish");
    expect(finishEnding(false)).toBe("incomplete_finish");
    expect(isBehavioralEnding("explicit_abandonment")).toBe(true);
    expect(isBehavioralEnding("human_time_limit")).toBe(false);
    expect(isBehavioralEnding("technical_invalid_ending")).toBe(false);
  });

  it("distinguishes zero/false from N/A, censored, technical invalid, and missing", () => {
    expect(validMeasure("zero", 0).status).toBe("valid");
    expect(validMeasure("false", false).status).toBe("valid");
    expect(unavailableMeasure("na", "not_applicable")).toMatchObject({ value: null, status: "not_applicable" });
    expect(unavailableMeasure("c", "censored").status).toBe("censored");
    expect(unavailableMeasure("t", "technical_invalid").status).toBe("technical_invalid");
    expect(unavailableMeasure("m", "missing").status).toBe("missing");
  });
});

describe("generic fixture engine", () => {
  it("executes the synthetic fixture successfully", () => {
    expect(executeSyntheticFixture()).toMatchObject({ passed: true, stateIds: ["synthetic.idle", "synthetic.done"], exposureIds: ["synthetic.instructions", "synthetic.complete"] });
  });

  it("detects incorrect expected state, exposure, ending, and quality", () => {
    const base = syntheticFixtureModule.referenceFixtures[0];
    const execute = (expected: ReferenceFixture["expected"]) => executeReferenceFixture(syntheticFixtureModule, { ...base, expected });
    expect(execute({ ...base.expected, stateIds: ["wrong"] }).passed).toBe(false);
    expect(execute({ ...base.expected, exposureIds: ["wrong"] }).passed).toBe(false);
    expect(execute({ ...base.expected, endingStatus: "incomplete_finish" }).passed).toBe(false);
    expect(execute({ ...base.expected, qualityStatus: "technical_invalid" }).passed).toBe(false);
  });
});
