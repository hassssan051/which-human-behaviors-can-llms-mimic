import { FileText } from "lucide-react";
import type { TroubleshootingModel } from "../types";

export function DocumentBody({
  document,
}: {
  document: NonNullable<TroubleshootingModel["document"]>;
}) {
  return (
    <section
      className="flex flex-col bg-slate-50/50 min-h-[400px]"
      aria-label={`Read-only document ${document.displayName}`}
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-blue-600" aria-hidden="true" />
          <strong className="text-slate-900 font-semibold">
            {document.displayName}
          </strong>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 bg-slate-100 text-slate-500 rounded uppercase tracking-wider">
          Read-only
        </span>
      </div>
      <article className="max-h-125! flex-1 overflow-y-auto p-8 text-slate-700 leading-relaxed">
        <div className="max-w-3xl mx-auto bg-white p-10 rounded-sm shadow-sm border border-slate-200 text-[15px]">
          {document.content.split("\n").map((line, index) =>
            line ? (
              <p key={`${index}:${line}`} className="mb-4 last:mb-0">
                {line}
              </p>
            ) : (
              <div className="h-4" key={index} />
            ),
          )}
        </div>
      </article>
    </section>
  );
}
