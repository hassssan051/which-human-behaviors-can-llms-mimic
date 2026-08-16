import { describe, expect, it } from "vitest";
import { deriveC03Measures } from "./derive";
import { executeC03Fixture } from "./execute-fixture";
import { c03ReferenceFixtures } from "./fixtures";

describe("C03 end-to-end reference traces", () => {
  for (const fixture of c03ReferenceFixtures) {
    it(`${fixture.id}: ${fixture.purpose}`, () => {
      const runtime = executeC03Fixture(fixture);
      expect(runtime.state.stateId).toBe("ST");
      const measures = new Map(deriveC03Measures(runtime.trace).map((item) => [item.id, item]));
      for (const [measureId, expected] of Object.entries(fixture.expected ?? {})) {
        const actual = measures.get(measureId);
        expect(actual, `${measureId} is missing`).toBeDefined();
        expect(actual?.value, measureId).toEqual(expected);
        expect(actual?.status, measureId).toBe(expected === null ? "not_applicable" : "observed");
      }
    });
  }
});
