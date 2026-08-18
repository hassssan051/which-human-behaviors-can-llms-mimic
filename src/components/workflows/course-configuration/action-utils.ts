"use client";

import type { Presentation } from "@/workflows/core/types";

/** Finds an exposed, state-valid action descriptor. Mirrors the original lookup exactly. */
export function descriptor(
  presentation: Presentation,
  id: string,
  target?: string,
) {
  return presentation.actions.find(
    (action) =>
      action.id === id &&
      action.target === target &&
      action.existsInState &&
      action.exposed,
  );
}
