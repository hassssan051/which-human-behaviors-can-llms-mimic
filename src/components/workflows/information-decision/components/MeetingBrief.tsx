"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { InformationModel, WorkflowComponentProps } from "../types";
import { descriptor } from "./ActionButton";

type Props = WorkflowComponentProps & {
  model: InformationModel;
  compact?: boolean;
};

export function MeetingBriefControl({
  presentation,
  onAction,
  disabled,
  model,
  compact = false,
}: Props) {
  const toggle = descriptor(presentation, "I_TOGGLE_BRIEF", "meeting_brief");
  if (!toggle) return null;
  return (
    <CollapsibleTrigger asChild>
      <Button
        variant="ghost"
        disabled={disabled || !toggle.enabled}
        onClick={() => onAction({ id: "I_TOGGLE_BRIEF", target: "meeting_brief" })}
      >
        {model.meetingBriefOpen ? (
          <ChevronUp aria-hidden="true" />
        ) : (
          <ChevronDown aria-hidden="true" />
        )}
        {model.meetingBriefOpen
          ? "Hide meeting brief"
          : compact
            ? "Meeting brief"
            : "Show meeting brief"}
      </Button>
    </CollapsibleTrigger>
  );
}

export function MeetingBriefContent({ model }: Pick<Props, "model">) {
  return (
    <Card className="meeting-brief-card">
      <CardContent>
        <p className="task-copy">{model.taskBrief}</p>
        {model.requirements && (
          <div className="meeting-requirements">
            <div>
              <strong>Required</strong>
              <ul>
                {model.requirements
                  .filter((item) => item.kind === "Required")
                  .map((item) => (
                    <li key={item.text}>{item.text}</li>
                  ))}
              </ul>
            </div>
            <div>
              <strong>Strongly preferred</strong>
              <ul>
                {model.requirements
                  .filter((item) => item.kind !== "Required")
                  .map((item) => (
                    <li key={item.text}>{item.text}</li>
                  ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function MeetingBrief(props: Props) {
  return (
    <Collapsible className="meeting-brief-shell" open={props.model.meetingBriefOpen}>
      <MeetingBriefControl {...props} />
      <CollapsibleContent>
        <MeetingBriefContent model={props.model} />
      </CollapsibleContent>
    </Collapsible>
  );
}
