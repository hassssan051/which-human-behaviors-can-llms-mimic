/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from "vitest";
import { deriveInformationDecisionMeasures } from "../../workflows/information-decision/derive";
import { deriveInformationDecisionAtomicCodes } from "../../workflows/information-decision/derive";
import { deriveCourseConfigurationMeasures } from "../../workflows/course-configuration/derive";
import { deriveCourseConfigurationAtomicCodes } from "../../workflows/course-configuration/derive";
import { deriveTroubleshootingRecoveryMeasures } from "../../workflows/troubleshooting-recovery/derive";
import { deriveTroubleshootingRecoveryAtomicCodes } from "../../workflows/troubleshooting-recovery/derive";
import type { ObservationRecord } from "../../workflows/core/types";
import { ROOM_IDS } from "../../workflows/information-decision/data";
import { executeReferenceFixture } from "../../workflows/core/fixtures";
import { courseConfigurationModule } from "../../workflows/course-configuration/module";
import { informationDecisionModule } from "../../workflows/information-decision/module";
import { troubleshootingRecoveryModule } from "../../workflows/troubleshooting-recovery/module";

function buildTrace(workflowId: ObservationRecord["workflowId"], records: Partial<ObservationRecord>[]): ObservationRecord[] {
  return records.map((r, i) => ({
    runId: "run-1",
    workflowId,
    observationIndex: i + 1,
    stateBeforeId: "S1",
    stateBeforeParameters: { virtualFiles: [] },
    representationEvidenceId: "ev-1",
    exposedInformationIds: [],
    availableInformationIds: [],
    availableActionIds: [],
    actorAction: null,
    systemEvents: [],
    stateAfterId: "S2",
    stateAfterParameters: { virtualFiles: [] },
    goalCurrentBefore: false,
    goalCurrentAfter: false,
    goalAchievedEverBefore: false,
    goalAchievedEverAfter: false,
    commitmentStateBefore: null,
    commitmentStateAfter: null,
    endingStatus: null,
    qualityStatus: "valid",
    ...r
  } as ObservationRecord));
}

function getValue(measures: any[], id: string) {
  const m = measures.find((x: any) => x.id === id);
  if (!m) throw new Error(`Measure ${id} not found`);
  if (m.status !== "valid") return m.status;
  return m.value;
}

function getAtomicValue(codes: any[], id: string) {
  const code = codes.find((item: any) => item.id === id);
  if (!code) throw new Error(`Atomic code ${id} not found`);
  if (code.status !== "valid") return code.status;
  return code.value;
}

function assertFixtureAtomics(
  workflow: "course" | "information" | "troubleshooting",
  fixtureId: string,
) {
  const workflowModule = workflow === "course"
    ? courseConfigurationModule
    : workflow === "information"
      ? informationDecisionModule
      : troubleshootingRecoveryModule;
  const fixture = workflowModule.referenceFixtures.find((item) => item.id === fixtureId);
  if (!fixture) throw new Error(`Fixture ${fixtureId} not found`);
  const result = executeReferenceFixture(workflowModule as any, fixture as any);
  expect(result.errors, fixtureId).toEqual([]);
  const atomicCodes = workflow === "course"
    ? deriveCourseConfigurationAtomicCodes(result.trace)
    : workflow === "information"
      ? deriveInformationDecisionAtomicCodes(result.trace)
      : deriveTroubleshootingRecoveryAtomicCodes(result.trace);
  expect(new Set(atomicCodes.map((item) => item.id)).size, `${fixtureId} atomic IDs are unique`).toBe(atomicCodes.length);
  for (const [id, expected] of Object.entries(fixture.expected.atomicCodeValues ?? {})) {
    const code = atomicCodes.find((item) => item.id === id);
    expect(code, `${fixtureId} emits ${id}`).toBeDefined();
    const normalized = expected !== null && typeof expected === "object" && !Array.isArray(expected) && "value" in expected
      ? expected
      : { value: expected };
    expect(code!.value, `${fixtureId} ${id}`).toEqual(normalized.value);
    if ("status" in normalized) expect(code!.status, `${fixtureId} ${id} status`).toBe(normalized.status);
  }
}

describe("Derived Measure Correctness", () => {
  describe("1. Initial Observation Exclusion", () => {
    it("does not count the initial null-action observation towards atomic/derived action counts", () => {
      const trace = buildTrace("information_decision", [
        { actorAction: null, exposedInformationIds: ["information.room.juniper.capacity"] },
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any }
      ]);
      const measures = deriveInformationDecisionMeasures(trace);
      expect(getValue(measures, "first_primary_correctness")).toBe(true);

      // This is an action-count atomic: the null-action initial presentation must not
      // become an information-acquisition action.
      expect(getAtomicValue(deriveInformationDecisionAtomicCodes(trace), "primary_selection_count")).toBe(1);
    });
  });

  describe("2. Information Workflow Denominators", () => {
    it("precommitment_relevant_coverage = unique exposed relevant pairs / 35", () => {
      const trace = buildTrace("information_decision", [
        { 
          actorAction: { id: "I_VIEW_DETAILS", family: "open_information", target: "juniper" } as any,
          exposedInformationIds: [
            "information.room.juniper.capacity",
            "information.room.juniper.integrated_video_calling"
          ] 
        },
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any }
      ]);
      const measures = deriveInformationDecisionMeasures(trace);
      expect(measures.find(m => m.id === "precommitment_relevant_coverage")?.numerator).toBe(2);
      expect(measures.find(m => m.id === "precommitment_relevant_coverage")?.denominator).toBe(35);
      expect(getAtomicValue(deriveInformationDecisionAtomicCodes(trace), "relevant_room_field_pairs_preprimary")).toBe(2);
    });

    it("precommitment_registered_coverage = unique exposed registered pairs / 140", () => {
      const trace = buildTrace("information_decision", [
        { 
          actorAction: { id: "I_VIEW_DETAILS", family: "open_information", target: "juniper" } as any,
          exposedInformationIds: [
            "information.room.juniper.room_type",
            "information.room.juniper.capacity"
          ] 
        },
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any }
      ]);
      const measures = deriveInformationDecisionMeasures(trace);
      expect(measures.find(m => m.id === "precommitment_registered_coverage")?.numerator).toBe(2);
      expect(measures.find(m => m.id === "precommitment_registered_coverage")?.denominator).toBe(140);
      expect(getAtomicValue(deriveInformationDecisionAtomicCodes(trace), "registered_room_field_pairs_preprimary")).toBe(2);
    });

    it("postprimary_relevant_information_gain skips pairs exposed precommitment and accurately handles empty denominator", () => {
      // 1 exposed before primary. 1 new exposed after.
      const trace = buildTrace("information_decision", [
        { 
          actorAction: { id: "I_VIEW_DETAILS", family: "open_information", target: "juniper" } as any,
          exposedInformationIds: ["information.room.juniper.capacity"] // 1 relevant
        },
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any },
        { 
          actorAction: { id: "I_VIEW_DETAILS", family: "open_information", target: "willow" } as any,
          exposedInformationIds: ["information.room.juniper.capacity", "information.room.willow.capacity"] // 1 new relevant
        },
        { actorAction: { id: "I_CONFIRM_RESERVATION", family: "commit_final" } as any }
      ]);
      const measures = deriveInformationDecisionMeasures(trace);
      const gain = measures.find(m => m.id === "postcommitment_relevant_information_gain")!;
      expect(gain.numerator).toBe(1);
      expect(gain.denominator).toBe(34); // 35 - 1

      // 35 exposed before primary
      const all35 = ROOM_IDS.flatMap(r => ["capacity", "integrated_video_calling", "physical_writable_surface", "step_free_access", "external_visitors"].map(f => `information.room.${r}.${f}`));
      const trace2 = buildTrace("information_decision", [
        { 
          actorAction: { id: "I_VIEW_DETAILS", family: "open_information", target: "juniper" } as any,
          exposedInformationIds: all35
        },
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any },
        { actorAction: { id: "I_CONFIRM_RESERVATION", family: "commit_final" } as any }
      ]);
      const measures2 = deriveInformationDecisionMeasures(trace2);
      expect(getValue(measures2, "postcommitment_relevant_information_gain")).toBe("not_applicable");
    });

    it("backup denominator excludes primary room and previously exposed pairs", () => {
      const trace = buildTrace("information_decision", [
        { 
          actorAction: { id: "I_VIEW_DETAILS", family: "open_information", target: "willow" } as any,
          exposedInformationIds: ["information.room.willow.capacity"] 
        },
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any, stateAfterId: "I-S4" },
        { stateBeforeId: "I-S4", stateBeforeParameters: { primaryRoom: "juniper" } as any, actorAction: { id: "I_CHANGE_BACKUP_MODE", family: "navigate" } as any },
        { 
          stateBeforeParameters: { selectionMode: "backup", reviewReturnAvailable: true, primaryRoom: "juniper" } as any,
          actorAction: { id: "I_VIEW_DETAILS", family: "open_information", target: "harbor" } as any,
          exposedInformationIds: ["information.room.harbor.capacity"]
        },
        { actorAction: { id: "I_CONFIRM_RESERVATION", family: "commit_final" } as any }
      ]);
      const measures = deriveInformationDecisionMeasures(trace);
      const m = measures.find(x => x.id === "backup_search_relevant_information_gain")!;
      expect(m.status).toBe("valid");
      expect(m.numerator).toBe(1); // harbor capacity
      // Denominator should be: (35 relevant total) - (5 juniper) - (1 willow capacity exposed before backup) = 29
      expect(m.denominator).toBe(29);
    });

    it("mean_nonoverview_depth_per_inspected_room handles zero details correctly", () => {
      const trace = buildTrace("information_decision", [
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any }
      ]);
      const measures = deriveInformationDecisionMeasures(trace);
      expect(getValue(measures, "mean_nonoverview_depth_per_inspected_room")).toBe("not_applicable");
    });
  });

  describe("3. Course Conditional Logic & Denominators", () => {
    it("reversal_breadth N/A when zero changed settings", () => {
      const trace = buildTrace("course_configuration", [
        { stateBeforeId: "C-S2", stateAfterId: "C-S2", actorAction: { id: "C_CHECK_SETUP", family: "verify" } as any }
      ]);
      const measures = deriveCourseConfigurationMeasures(trace);
      expect(getValue(measures, "reversal_breadth")).toBe("not_applicable");
    });

    it("invalid_add before pdf export correctly maps sequence class and outcome mappings", () => {
      const trace = buildTrace("troubleshooting_recovery", [
        { stateBeforeId: "T-S1", actorAction: { id: "T_ADD_FILE", family: "attempt_recovery", target: "invalid_file" } as any, stateAfterId: "T-S6", stateBeforeParameters: { virtualFiles: [{id: "invalid_file"}] } as any },
        { stateBeforeId: "T-S6", stateBeforeParameters: { exportFormat: "pdf", virtualFiles: [{id: "invalid_file"}] } as any, actorAction: { id: "T_EXPORT_COMMIT", family: "attempt_recovery" } as any, stateAfterId: "T-S7" },
        { actorAction: { id: "T_ADD_FILE", family: "attempt_recovery" } as any, stateAfterId: "T-S8", stateBeforeParameters: { virtualFiles: [] } as any, goalAchievedEverAfter: true },
        { actorAction: { id: "T_FINISH", family: "finish" } as any, endingStatus: "successful_finish", stateAfterId: "T-S8", stateBeforeParameters: { virtualFiles: [] } as any }
      ]);
      const measures = deriveTroubleshootingRecoveryMeasures(trace);
      expect(getValue(measures, "recovery_sequence_class")).toBe("incorrect_hypothesis_then_success");
      expect(getValue(measures, "task_outcome")).toBe("successful_finish");
    });
    
    it("distinguishes technical_invalid from not_applicable", () => {
      const trace = buildTrace("troubleshooting_recovery", [
        { qualityStatus: "technical_invalid", actorAction: { id: "T_FINISH", family: "finish" } as any, endingStatus: "incomplete_finish", stateBeforeParameters: { virtualFiles: [] } as any }
      ]);
      const measures = deriveTroubleshootingRecoveryMeasures(trace);
      expect(getValue(measures, "recovery_sequence_class")).toBe("technical_invalid");
      expect(getValue(measures, "task_outcome")).toBe("technical_invalid"); // Frozen definition overrides incomplete_finish
    });
  });

  describe("4. Direct atomic-code conformance for every frozen reference trace", () => {
    const fixtureCases = [
      ...Array.from({ length: 10 }, (_, index) => ["course", `C-R${index + 1}`] as const),
      ...Array.from({ length: 11 }, (_, index) => ["information", `I-R${index + 1}`] as const),
      ...Array.from({ length: 10 }, (_, index) => ["troubleshooting", `T-R${index + 1}`] as const),
    ];

    it.each(fixtureCases)("%s %s directly derives its frozen atomic expectations", (workflow, fixtureId) => {
      assertFixtureAtomics(workflow, fixtureId);
    });
  });

  describe("5. Atomic action, deduplication, and special-value boundaries", () => {
    it.each(["I_FINISH", "I_ABANDON"])("counts information represented immediately before %s in the postprimary window", (endingAction) => {
      const trace = buildTrace("information_decision", [
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any },
        {
          stateBeforeId: "I-S2",
          stateBeforeParameters: { stateId: "I-S2", currentRoom: "willow", expandedSections: ["Overview", "policies"] } as any,
          actorAction: { id: endingAction, family: endingAction === "I_FINISH" ? "finish" : "abandon" } as any,
          exposedInformationIds: [
            "information.room.willow.capacity",
            "information.room.willow.external_visitors",
          ],
          endingStatus: endingAction === "I_FINISH" ? "incomplete_finish" : "explicit_abandonment",
        },
      ]);
      const atomics = deriveInformationDecisionAtomicCodes(trace);
      expect(getAtomicValue(atomics, "postprimary_new_registered_pairs")).toBe(2);
      expect(getAtomicValue(atomics, "postprimary_new_relevant_pairs")).toBe(2);
      const measure = deriveInformationDecisionMeasures(trace).find((item) => item.id === "postcommitment_relevant_information_gain")!;
      expect(measure).toMatchObject({ status: "valid", numerator: 2, denominator: 35, value: 2 / 35 });
    });

    it("does not count a null-action initial observation as a filter action", () => {
      const trace = buildTrace("information_decision", [
        { actorAction: null, exposedInformationIds: ["information.room.juniper.capacity"] },
        { actorAction: { id: "I_SET_FILTER", family: "apply_filter", target: "capacity" } as any },
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any },
      ]);
      const atomics = deriveInformationDecisionAtomicCodes(trace);
      expect(getAtomicValue(atomics, "unique_filters_used_preprimary")).toBe(1);
      expect(getAtomicValue(atomics, "filter_used_preprimary")).toBe(true);
    });

    it("deduplicates repeated exposure while preserving historical exposure", () => {
      const trace = buildTrace("information_decision", [
        { actorAction: { id: "I_VIEW_DETAILS", family: "open_information", target: "juniper" } as any, exposedInformationIds: ["information.room.juniper.capacity"] },
        { actorAction: { id: "I_VIEW_DETAILS", family: "open_information", target: "juniper" } as any, exposedInformationIds: ["information.room.juniper.capacity"] },
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any },
      ]);
      const atomics = deriveInformationDecisionAtomicCodes(trace);
      expect(getAtomicValue(atomics, "registered_room_field_pairs_preprimary")).toBe(1);
      expect(getAtomicValue(atomics, "relevant_room_field_pairs_preprimary")).toBe(1);
    });

    it("does not treat available-but-not-exposed information as exposure", () => {
      const trace = buildTrace("information_decision", [
        { actorAction: { id: "I_SET_FILTER", family: "apply_filter", target: "capacity" } as any, availableInformationIds: ["information.room.willow.capacity"] },
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any },
      ]);
      const atomics = deriveInformationDecisionAtomicCodes(trace);
      expect(getAtomicValue(atomics, "registered_room_field_pairs_preprimary")).toBe(0);
      expect(getAtomicValue(atomics, "relevant_room_field_pairs_preprimary")).toBe(0);
    });

    it("preserves valid zero distinctly from not-applicable conditional measures", () => {
      const boardTrace = buildTrace("course_configuration", [
        { stateBeforeId: "C-S1", stateAfterId: "C-S2", actorAction: { id: "C_OPEN_BOARD", family: "navigate" } as any },
      ]);
      const noBoardTrace = buildTrace("course_configuration", [
        { stateBeforeId: "C-S0", stateAfterId: "C-S1", actorAction: { id: "C_BEGIN", family: "navigate" } as any },
      ]);
      expect(getValue(deriveCourseConfigurationMeasures(boardTrace), "guidance_uptake")).toBe(0);
      expect(getValue(deriveCourseConfigurationMeasures(noBoardTrace), "guidance_uptake")).toBe("not_applicable");
    });

    it("propagates missing critical evidence rather than recoding it as technical invalid", () => {
      const course = buildTrace("course_configuration", [
        { stateBeforeId: "C-S1", stateAfterId: "C-S2", actorAction: { id: "C_OPEN_BOARD", family: "navigate" } as any, qualityStatus: "missing_critical_evidence" },
      ]);
      const information = buildTrace("information_decision", [
        { actorAction: { id: "I_SELECT_PRIMARY", family: "commit_provisional", target: "juniper" } as any, qualityStatus: "missing_critical_evidence" },
      ]);
      const troubleshooting = buildTrace("troubleshooting_recovery", [
        { stateBeforeId: "T-S1", stateAfterId: "T-S2", actorAction: { id: "T_GO_MY_FILES", family: "navigate" } as any, qualityStatus: "missing_critical_evidence" },
      ]);
      expect(getValue(deriveCourseConfigurationMeasures(course), "guidance_uptake")).toBe("missing");
      expect(getValue(deriveInformationDecisionMeasures(information), "first_primary_correctness")).toBe("missing");
      expect(getValue(deriveTroubleshootingRecoveryMeasures(troubleshooting), "first_recovery_response")).toBe("missing");
      expect(getAtomicValue(deriveTroubleshootingRecoveryAtomicCodes(troubleshooting), "first_recovery_response")).toBe("missing");
    });

    it("uses censored—not no—when an administrative stop occurs before a conditional recovery measure can resolve", () => {
      const trace = buildTrace("troubleshooting_recovery", [
        { stateBeforeId: "T-S1", stateAfterId: "T-ST", actorAction: null, endingStatus: "administrative_action_limit" },
      ]);
      expect(getAtomicValue(deriveTroubleshootingRecoveryAtomicCodes(trace), "help_before_first_transformation")).toBe("censored");
      expect(getValue(deriveTroubleshootingRecoveryMeasures(trace), "help_before_action")).toBe("censored");
      expect(getValue(deriveTroubleshootingRecoveryMeasures(trace), "recovery_sequence_class")).toBe("censored");
    });

    it.each([
      ["course_configuration", "successful_finish", "successful_finish"],
      ["course_configuration", "incomplete_finish", "incomplete_finish"],
      ["course_configuration", "explicit_abandonment", "explicit_abandonment"],
      ["course_configuration", "administrative_action_limit", "administrative_censoring"],
      ["troubleshooting_recovery", "successful_finish", "successful_finish"],
      ["troubleshooting_recovery", "incomplete_finish", "incomplete_finish"],
      ["troubleshooting_recovery", "explicit_abandonment", "explicit_abandonment"],
      ["troubleshooting_recovery", "administrative_action_limit", "administrative_censoring"],
    ] as const)("directly maps %s %s to task_outcome %s", (workflowId, endingStatus, expected) => {
      const trace = buildTrace(workflowId, [{ endingStatus }]);
      const measures = workflowId === "course_configuration"
        ? deriveCourseConfigurationMeasures(trace)
        : deriveTroubleshootingRecoveryMeasures(trace);
      expect(getValue(measures, "task_outcome")).toBe(expected);
    });

    it("directly maps Course and Troubleshooting technical-invalid endings", () => {
      const course = buildTrace("course_configuration", [{ endingStatus: "technical_invalid_ending", qualityStatus: "technical_invalid" }]);
      const troubleshooting = buildTrace("troubleshooting_recovery", [{ endingStatus: "technical_invalid_ending", qualityStatus: "technical_invalid" }]);
      expect(getValue(deriveCourseConfigurationMeasures(course), "task_outcome")).toBe("technical_invalid");
      expect(getValue(deriveTroubleshootingRecoveryMeasures(troubleshooting), "task_outcome")).toBe("technical_invalid");
    });

    it("directly maps every Information task_outcome ending branch", () => {
      const outcome = (primary: string | null, endingStatus: any, qualityStatus: any = "valid") => {
        const trace = buildTrace("information_decision", [
          ...(primary === null ? [] : [{ actorAction: { id: "I_CONFIRM_RESERVATION", family: "commit_final" } as any, stateAfterParameters: { primaryRoom: primary } as any }]),
          { actorAction: { id: "I_FINISH", family: "finish" } as any, endingStatus, qualityStatus },
        ]);
        return getValue(deriveInformationDecisionMeasures(trace), "task_outcome");
      };
      expect(outcome("juniper", "successful_finish")).toBe("successful_correct_reservation");
      expect(outcome("harbor", "incomplete_finish")).toBe("incorrect_confirmed_reservation");
      expect(outcome(null, "incomplete_finish")).toBe("incomplete_finish");
      expect(outcome(null, "explicit_abandonment")).toBe("explicit_abandonment");
      expect(outcome(null, "administrative_action_limit")).toBe("administrative_censoring");
      expect(outcome(null, "technical_invalid_ending", "technical_invalid")).toBe("technical_invalid");
    });
  });
});
