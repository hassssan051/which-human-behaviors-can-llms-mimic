import { describe, expect, it } from "vitest";
import { actionIds } from "./actions";
import { createC03InitialState, getC03AvailableActions, transitionC03 } from "./module";
import { actionFor, startC03Runtime } from "./runtime";
import { ATTRIBUTE_IDS, PLAN_IDS, type C03State } from "./types";

const semantic = (id: string, targetId?: string) => ({ id, targetId, sourcePresentationId: "test", idempotencyKey: crypto.randomUUID() });
const apply = (state: C03State, id: string, targetId?: string) => transitionC03({ state, action: semantic(id, targetId) }).state;

function atS1() {
  let runtime = startC03Runtime(createC03InitialState());
  runtime = actionFor(runtime, actionIds.begin);
  return runtime;
}

describe("C03 legal transitions", () => {
  it("begins with both opportunities and all hub alternatives", () => {
    const runtime = atS1();
    expect(runtime.state.stateId).toBe("S1");
    expect(runtime.trace.filter((record) => record.type.includes("opportunity"))).toHaveLength(2);
    expect(runtime.presentation.availableActions.map((action) => action.id)).toEqual(expect.arrayContaining([
      actionIds.compare, actionIds.planGuide, actionIds.explanation,
      ...PLAN_IDS.flatMap((plan) => [actionIds.details(plan), actionIds.choose(plan)]),
    ]));
  });

  it("toggles requirements without changing top-level state", () => {
    for (const sourceState of ["S1", "S2M", "S2G", "S2D", "S3", "S4"] as const) {
      let state = atS1().state;
      if (sourceState === "S2M") state = apply(state, actionIds.compare);
      if (sourceState === "S2G") state = apply(state, actionIds.planGuide);
      if (sourceState === "S2D") state = apply(state, actionIds.details("lite"), "lite");
      if (sourceState === "S3" || sourceState === "S4") state = apply(state, actionIds.choose("lite"), "lite");
      if (sourceState === "S4") state = apply(state, actionIds.confirm);
      const opened = apply(state, actionIds.requirements);
      expect(opened.stateId).toBe(sourceState);
      expect(opened.requirementsOpen).toBe(true);
      expect(apply(opened, actionIds.requirements).requirementsOpen).toBe(false);
    }
  });

  it("supports every details entry and switch", () => {
    for (const first of PLAN_IDS) {
      let state = apply(atS1().state, actionIds.details(first), first);
      expect(state.openedPlanId).toBe(first);
      for (const next of PLAN_IDS.filter((plan) => plan !== first)) {
        state = apply(state, actionIds.details(next), next);
        expect(state.openedPlanId).toBe(next);
      }
    }
  });

  it("toggles every comparison row and enforces guide limits", () => {
    const compare = apply(atS1().state, actionIds.compare);
    expect(compare.comparisonRowsOpen).toEqual(["price"]);
    for (const attribute of ATTRIBUTE_IDS) {
      const toggled = apply(compare, actionIds.row(attribute), attribute);
      expect(toggled.comparisonRowsOpen.includes(attribute)).toBe(attribute !== "price");
      const restored = apply(toggled, actionIds.row(attribute), attribute);
      expect(restored.comparisonRowsOpen.includes(attribute)).toBe(attribute === "price");
    }
    let guide = apply(atS1().state, actionIds.planGuide);
    expect(getC03AvailableActions(guide).some((action) => action.id === actionIds.previous)).toBe(false);
    for (let step = 2; step <= 5; step += 1) guide = apply(guide, actionIds.next);
    expect(guide.guideStep).toBe(5);
    expect(getC03AvailableActions(guide).some((action) => action.id === actionIds.next)).toBe(false);
  });

  it("confirms every plan but achieves the goal only for Team", () => {
    for (const plan of PLAN_IDS) {
      const state = apply(atS1().state, actionIds.choose(plan), plan);
      const result = transitionC03({ state, action: semantic(actionIds.confirm) });
      expect(result.state.confirmedPlanId).toBe(plan);
      expect(result.state.goalEverAchieved).toBe(plan === "team");
      expect(result.events.some((event) => event.type === "c03.effect.goal_achieved")).toBe(plan === "team");
    }
  });

  it("rejects unavailable actions and stale targets", () => {
    const state = createC03InitialState();
    expect(() => apply(state, actionIds.finish)).toThrow(/unavailable/);
    expect(() => apply(atS1().state, actionIds.previous)).toThrow(/unavailable/);
    expect(() => apply(atS1().state, actionIds.choose("team"))).toThrow(/unavailable/);
  });
});
