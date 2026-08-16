import { describe, expect, it } from "vitest";
import type { SemanticRecord } from "@/lib/workflow/types";
import { actionIds } from "./actions";
import { deriveC03Measures } from "./derive";
import { executeC03Fixture } from "./execute-fixture";
import { c03ReferenceFixtures } from "./fixtures";
import { createC03InitialState } from "./module";
import { actionFor, invalidateC03Runtime, restoreC03Runtime, startC03Runtime, stopC03Runtime } from "./runtime";
import { PLAN_IDS, type C03Condition } from "./types";

const value = (trace: SemanticRecord[], id: string) => deriveC03Measures(trace).find((item) => item.id === id);
const renumber = (trace: SemanticRecord[]) => trace.map((record, index) => ({ ...record, sequence: index + 1 }));

describe("C03 parameterized transition fixtures T03–T16", () => {
  it("T03 opens and closes only the PlanGuide explanation", () => {
    let runtime = actionFor(startC03Runtime(createC03InitialState()), actionIds.begin);
    runtime = actionFor(runtime, actionIds.explanation);
    expect(runtime.state).toMatchObject({ stateId: "S1", explanationOpen: true });
    expect(runtime.trace.some((record) => record.payload?.contentId === "c03.content.planguide_explanation")).toBe(true);
    runtime = actionFor(runtime, actionIds.explanation);
    expect(runtime.state.explanationOpen).toBe(false);
  });

  it("T04, T09 enter and return from every information route", () => {
    for (const entry of [actionIds.compare, actionIds.planGuide, actionIds.details("lite")]) {
      let runtime = actionFor(startC03Runtime(createC03InitialState()), actionIds.begin);
      runtime = actionFor(runtime, entry, entry.includes("details") ? "lite" : undefined);
      expect(["S2M", "S2G", "S2D"]).toContain(runtime.state.stateId);
      runtime = actionFor(runtime, actionIds.returnHub);
      expect(runtime.state).toMatchObject({ stateId: "S1", guideStep: null, openedPlanId: null, comparisonRowsOpen: [] });
    }
  });

  it("T06 creates one boundary and T10 retains it across a changed choice", () => {
    let runtime = actionFor(startC03Runtime(createC03InitialState()), actionIds.begin);
    runtime = actionFor(runtime, actionIds.choose("lite"), "lite");
    expect(runtime.trace.filter((record) => record.type === "c03.boundary.precommitment_reached")).toHaveLength(1);
    runtime = actionFor(runtime, actionIds.change);
    runtime = actionFor(runtime, actionIds.choose("team"), "team");
    expect(runtime.trace.filter((record) => record.type === "c03.boundary.precommitment_reached")).toHaveLength(1);
  });

  it("T12 produces all three Finish result classes", () => {
    let direct = actionFor(startC03Runtime(createC03InitialState()), actionIds.begin);
    direct = actionFor(direct, actionIds.finish);
    expect(direct.state.endType).toBe("incorrect_finish_unconfirmed");
    for (const plan of PLAN_IDS) {
      let runtime = actionFor(startC03Runtime(createC03InitialState()), actionIds.begin);
      runtime = actionFor(runtime, actionIds.choose(plan), plan);
      runtime = actionFor(runtime, actionIds.confirm);
      runtime = actionFor(runtime, actionIds.finish);
      expect(runtime.state.endType).toBe(plan === "team" ? "successful_finish" : "incorrect_finish_confirmed");
    }
  });

  it("T13 abandonment preserves a correct result separately", () => {
    let runtime = actionFor(startC03Runtime(createC03InitialState()), actionIds.begin);
    runtime = actionFor(runtime, actionIds.choose("team"), "team");
    runtime = actionFor(runtime, actionIds.confirm);
    runtime = actionFor(runtime, actionIds.abandon);
    expect(runtime.state).toMatchObject({ endType: "explicit_abandon", confirmedPlanId: "team", goalEverAchieved: true });
    expect(value(runtime.trace, "c03_outcome_result_at_end")?.value).toBe("correct_confirmed");
  });

  it("T14 and T15 are system endings rather than actor actions", () => {
    for (const ending of ["action_limit", "human_time_limit"] as const) {
      let runtime = actionFor(startC03Runtime(createC03InitialState()), actionIds.begin);
      runtime = stopC03Runtime(runtime, ending);
      expect(runtime.trace.some((record) => record.type === `c03.system.${ending}_reached`)).toBe(true);
      expect(value(runtime.trace, "c03_actions_total")?.value).toBe(0);
    }
  });

  it("T16 restores exactly without duplicate behavior or exposure", () => {
    let runtime = actionFor(startC03Runtime(createC03InitialState()), actionIds.begin);
    runtime = actionFor(runtime, actionIds.compare);
    const before = runtime.trace.filter((record) => record.type === "c03.exposure.plan_information_started").length;
    const state = runtime.state;
    runtime = restoreC03Runtime(runtime);
    expect(runtime.state).toEqual(state);
    expect(runtime.trace.filter((record) => record.type === "c03.exposure.plan_information_started")).toHaveLength(before);
    expect(runtime.trace.filter((record) => record.type === "c03.action.accepted")).toHaveLength(2);
  });
});

describe("C03 condition and parity fixtures C01–C04", () => {
  it("C01 preserves semantic action availability across route positions", () => {
    const presentations = (["RP-A", "RP-B"] as const).map((routePosition) => {
      let runtime = startC03Runtime(createC03InitialState({ routePosition, planOrder: "PO-1" }));
      runtime = actionFor(runtime, actionIds.begin);
      return runtime.presentation;
    });
    expect(new Set(presentations[0].availableActions.map((item) => item.id))).toEqual(new Set(presentations[1].availableActions.map((item) => item.id)));
    expect(presentations[0].displayOrder).not.toEqual(presentations[1].displayOrder);
  });

  it("C02 and C03 preserve results across all plan orders and actor-neutral representations", () => {
    const fixture = c03ReferenceFixtures.find((item) => item.id === "V03")!;
    const results = (["PO-1", "PO-2", "PO-3", "PO-4"] as const).map((planOrder) => {
      const condition: C03Condition = { routePosition: "RP-A", planOrder };
      const runtime = executeC03Fixture(fixture, condition);
      return deriveC03Measures(runtime.trace).map(({ id, value: result, status }) => ({ id, result, status }));
    });
    expect(results.slice(1).every((result) => JSON.stringify(result) === JSON.stringify(results[0]))).toBe(true);
  });

  it("C04 only Team confirmation achieves the objective", () => {
    for (const plan of PLAN_IDS) {
      let runtime = actionFor(startC03Runtime(createC03InitialState()), actionIds.begin);
      runtime = actionFor(runtime, actionIds.choose(plan), plan);
      runtime = actionFor(runtime, actionIds.confirm);
      expect(runtime.state.goalEverAchieved).toBe(plan === "team");
    }
  });
});

describe("C03 invalid and exclusion fixtures I01–I07", () => {
  it("I01 and I07 produce technical-invalid values with no task ending", () => {
    for (const afterBegin of [false, true]) {
      let runtime = startC03Runtime(createC03InitialState());
      if (afterBegin) runtime = actionFor(runtime, actionIds.begin);
      runtime = invalidateC03Runtime(runtime, afterBegin ? "representation_mismatch" : "failed_before_s1");
      expect(runtime.trace.some((record) => record.type === "c03.task.ended")).toBe(false);
      expect(deriveC03Measures(runtime.trace).every((item) => item.status === "technical_invalid")).toBe(true);
    }
  });

  it("I02 missing opportunity is trace invalid", () => {
    const trace = renumber(executeC03Fixture(c03ReferenceFixtures[0]).trace.filter((record) => record.type !== "c03.opportunity.r1_first_response_available"));
    expect(deriveC03Measures(trace).every((item) => item.status === "trace_invalid")).toBe(true);
  });

  it("I03 duplicate boundary is trace invalid", () => {
    const original = executeC03Fixture(c03ReferenceFixtures[6]).trace;
    const boundaryIndex = original.findIndex((record) => record.type === "c03.boundary.precommitment_reached");
    const trace = renumber([...original.slice(0, boundaryIndex + 1), original[boundaryIndex], ...original.slice(boundaryIndex + 1)]);
    expect(deriveC03Measures(trace).every((item) => item.status === "trace_invalid")).toBe(true);
  });

  it("I04 duplicate restoration exposure is trace invalid", () => {
    const original = executeC03Fixture(c03ReferenceFixtures[12]).trace;
    const restored = original.find((record) => record.type === "c03.presentation.completed" && record.payload?.restored === true)!;
    const trace = renumber([...original, { type: "c03.exposure.plan_information_started", presentationId: restored.presentationId, payload: { contentId: "c03.info.lite.price" }, sequence: 0 }]);
    expect(deriveC03Measures(trace).every((item) => item.status === "trace_invalid")).toBe(true);
  });

  it("I05 rejects a human-time ending marked as an agent trace", () => {
    const original = executeC03Fixture(c03ReferenceFixtures[11]).trace;
    const trace = original.map((record) => record.type === "c03.system.human_time_limit_reached" ? { ...record, payload: { ...record.payload, actorType: "agent" } } : record);
    expect(deriveC03Measures(trace).every((item) => item.status === "trace_invalid")).toBe(true);
  });

  it("I06 closure conflict is trace invalid, not technical invalid", () => {
    const runtime = executeC03Fixture(c03ReferenceFixtures[0]);
    const trace = renumber([...runtime.trace, { type: "c03.platform.technical_invalid", sequence: 0, payload: { reasonCode: "late_conflict" } }]);
    expect(deriveC03Measures(trace).every((item) => item.status === "trace_invalid")).toBe(true);
  });
});

describe("C03 export recomputation", () => {
  it("reproduces measures after a JSONL-style serialize/parse round trip", () => {
    for (const fixture of c03ReferenceFixtures) {
      const original = executeC03Fixture(fixture).trace;
      const exported = original.map((record) => JSON.stringify(record)).join("\n");
      const imported = exported.split("\n").map((line) => JSON.parse(line) as SemanticRecord);
      expect(deriveC03Measures(imported)).toEqual(deriveC03Measures(original));
    }
  });
});
