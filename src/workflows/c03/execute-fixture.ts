import type { ReferenceFixture } from "@/lib/workflow/types";
import { createC03InitialState } from "./module";
import { actionFor, restoreC03Runtime, startC03Runtime, stopC03Runtime } from "./runtime";
import type { C03Condition } from "./types";

export function executeC03Fixture(
  fixture: ReferenceFixture,
  condition: C03Condition = { routePosition: "RP-A", planOrder: "PO-1" },
) {
  let runtime = startC03Runtime(createC03InitialState(condition));
  for (const action of fixture.actions) {
    if (action.id === "c03.system.action_limit_reached") {
      runtime = stopC03Runtime(runtime, "action_limit");
    } else if (action.id === "c03.system.human_time_limit_reached") {
      runtime = stopC03Runtime(runtime, "human_time_limit");
    } else if (action.id === "c03.platform.reload_requested") {
      runtime = restoreC03Runtime(runtime);
    } else {
      runtime = actionFor(runtime, action.id, action.targetId);
    }
  }
  return runtime;
}
