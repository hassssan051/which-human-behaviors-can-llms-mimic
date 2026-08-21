"use client";

import type { CourseRequirementModel } from "../types";

/**
 * Requirements — renders the five workshop outcome statements.
 * v1.1: requirements are read-only outcome statements, not literal setting/value pairs.
 * No click targets, no hover state, no checkmarks, no numbering, not collapsible.
 */
export function Requirements({
  requirements,
}: {
  requirements: CourseRequirementModel[];
}) {
  return (
    <section
      className="bg-slate-50 border border-slate-200 rounded-md p-4 text-sm mb-4"
      aria-label="Workshop setup requirements"
    >
      <strong className="block text-slate-800 font-semibold mb-2">
        Practice Board setup for this workshop
      </strong>
      <ul className="text-slate-700 space-y-1.5 leading-snug list-none m-0 p-0">
        {requirements.map((req) => {
          // Bold the emphasis span within the text
          const idx = req.text.indexOf(req.emphasis);
          if (idx === -1) {
            return <li key={req.text}>{req.text}</li>;
          }
          return (
            <li key={req.text}>
              {req.text.slice(0, idx)}
              <strong>{req.emphasis}</strong>
              {req.text.slice(idx + req.emphasis.length)}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
