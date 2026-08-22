import { describe, expect, it } from "vitest";
import { FROZEN_DERIVED_IDS } from "./derived-measure-domain-contract";
import { courseConfigurationModule } from "../../workflows/course-configuration/module";
import { informationDecisionModule } from "../../workflows/information-decision/module";
import { troubleshootingRecoveryModule } from "../../workflows/troubleshooting-recovery/module";
import { runWorkflowFixtures } from "../../workflows/core/fixtures";
import {
  COURSE_DERIVATION_VERSION,
  INFORMATION_DERIVATION_VERSION,
  THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION,
  TROUBLESHOOTING_DERIVATION_VERSION,
} from "../../workflows/core/versions";

const workflows = [
  ["course", courseConfigurationModule],
  ["information", informationDecisionModule],
  ["troubleshooting", troubleshootingRecoveryModule],
] as const;

function domainContains(definition: typeof courseConfigurationModule.measureManifest.definitions[number], value: unknown) {
  const domain = definition.valueDomain;
  if (domain.validValues) return domain.validValues.some((allowed) => Object.is(allowed, value));
  return typeof value === "number" && (domain.minimum === undefined || value >= domain.minimum) && (domain.maximum === undefined || value <= domain.maximum);
}

describe("frozen derived-measure ID and domain contract", () => {
  it("exposes v1.6 derivation provenance without changing the v1.5 observation schema", () => {
    expect(courseConfigurationModule.metadata.observationSchemaVersion).toBe(THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION);
    expect(informationDecisionModule.metadata.observationSchemaVersion).toBe(THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION);
    expect(troubleshootingRecoveryModule.metadata.observationSchemaVersion).toBe(THREE_WORKFLOW_OBSERVATION_SCHEMA_VERSION);
    expect(courseConfigurationModule.metadata.derivationVersion).toBe(COURSE_DERIVATION_VERSION);
    expect(informationDecisionModule.metadata.derivationVersion).toBe(INFORMATION_DERIVATION_VERSION);
    expect(troubleshootingRecoveryModule.metadata.derivationVersion).toBe(TROUBLESHOOTING_DERIVATION_VERSION);
  });

  it("rejects statuses outside the exact frozen special-status domain", () => {
    const course = new Map(courseConfigurationModule.measureManifest.definitions.map((definition) => [definition.id, definition]));
    const information = new Map(informationDecisionModule.measureManifest.definitions.map((definition) => [definition.id, definition]));
    const troubleshooting = new Map(troubleshootingRecoveryModule.measureManifest.definitions.map((definition) => [definition.id, definition]));

    for (const status of ["censored", "not_applicable", "technical_invalid"]) {
      expect(course.get("task_outcome")!.valueDomain.allowedNonValidStatuses).not.toContain(status);
      expect(information.get("task_outcome")!.valueDomain.allowedNonValidStatuses).not.toContain(status);
      expect(troubleshooting.get("task_outcome")!.valueDomain.allowedNonValidStatuses).not.toContain(status);
    }
    expect(course.get("premature_progression_attempts")!.valueDomain.allowedNonValidStatuses).not.toContain("not_applicable");
    expect(course.get("reverification_after_invalidation")!.valueDomain.allowedNonValidStatuses).toEqual(["not_applicable", "censored", "technical_invalid", "missing"]);
    expect(information.get("primary_change_realized")!.valueDomain.allowedNonValidStatuses).toEqual(["not_applicable", "censored", "technical_invalid", "missing"]);
    expect(troubleshooting.get("help_before_action")!.valueDomain.allowedNonValidStatuses).toEqual(["not_applicable", "censored", "technical_invalid", "missing"]);
  });

  it.each(workflows)("%s implementation, manifest, fixture outputs, and domains agree", (name, workflow) => {
    const definitions = workflow.measureManifest.definitions;
    const manifestIds = definitions.map((definition) => definition.id);
    const derivedIds = workflow.deriveMeasures([]).map((measure) => measure.id);
    expect(new Set(manifestIds).size).toBe(manifestIds.length);
    expect(new Set(derivedIds).size).toBe(derivedIds.length);
    expect(manifestIds).toEqual(FROZEN_DERIVED_IDS[name]);
    expect(derivedIds).toEqual(FROZEN_DERIVED_IDS[name]);

    const byId = new Map(definitions.map((definition) => [definition.id, definition]));
    for (const result of runWorkflowFixtures(workflow)) {
      expect(result.errors, `fixture ${result.trace[0]?.runId}`).toEqual([]);
      for (const measure of workflow.deriveMeasures(result.trace)) {
        const definition = byId.get(measure.id)!;
        if (measure.status === "valid") expect(domainContains(definition, measure.value), `${name}.${measure.id}`).toBe(true);
        else expect(definition.valueDomain.allowedNonValidStatuses).toContain(measure.status);
      }
    }
  });
});
