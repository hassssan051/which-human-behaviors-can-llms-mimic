import { FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActionButton } from "../action-utils";
import type { TroubleshootingScreenProps } from "../types";

export function BriefScreen({
  presentation,
  onAction,
  disabled,
  model,
}: TroubleshootingScreenProps) {
  return (
    <div className="workflow-stack">
      <Card className="panel overflow-hidden border border-slate-200 shadow-sm">
        <CardHeader className="bg-slate-50/60 pb-6 border-b border-slate-100">
          <div>
            <span className="text-indigo-600 font-bold tracking-wider text-xs uppercase flex items-center gap-1.5">
              <FileText className="w-4 h-4" aria-hidden="true" />
              Troubleshooting Recovery
            </span>
            <CardTitle className="mt-2 text-3xl! font-extrabold tracking-tight text-slate-900">
              Project Meeting Handout
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="">
          <h3 className="mb-4 text-xl font-bold text-slate-900">Your task</h3>
          <div
            aria-label="Troubleshooting task brief"
            className="text-lg text-slate-600 leading-relaxed space-y-4 max-w-3xl"
          >
            {model.taskBrief?.split("\n\n").map((paragraph, index) => {
              if (paragraph.includes("simulation")) {
                return (
                  <p
                    key={index}
                    className="bg-indigo-50/50 text-indigo-800 border border-indigo-100/60 px-4 py-3 rounded-lg text-base inline-block"
                  >
                    <em>{paragraph}</em>
                  </p>
                );
              }

              if (paragraph.includes("Finish workflow")) {
                const parts = paragraph.split("Finish workflow");
                return (
                  <p key={index}>
                    {parts[0]}
                    <strong className="text-slate-900 font-semibold">
                      Finish workflow
                    </strong>
                    {parts[1]}
                  </p>
                );
              }

              return <p key={index}>{paragraph}</p>;
            })}
          </div>
          <div className="mt-10 pt-6 border-t border-slate-100 flex justify-end">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="T_BEGIN"
              variant="default"
              disabled={disabled}
              className="h-11 px-8 font-semibold text-base shadow-sm"
            >
              Begin
            </ActionButton>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
