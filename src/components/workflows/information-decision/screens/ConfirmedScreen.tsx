"use client";

import { CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { InformationModel, WorkflowComponentProps } from "../types";
import { ActionButton } from "../components/ActionButton";

type Props = WorkflowComponentProps & {
  model: InformationModel;
  confirmation: NonNullable<InformationModel["confirmation"]>;
};

export function ConfirmedScreen({
  confirmation,
  presentation,
  onAction,
  disabled,
}: Props) {
  return (
    <div className="workflow-stack">
      <Card className="panel success-card">
        <CardHeader>
          <CheckCircle2 aria-hidden="true" />
          <CardTitle>{confirmation.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p>{confirmation.time}</p>
          <div className="reservation-selection">
            <div>
              <span>Primary</span>
              <strong>{confirmation.primary}</strong>
            </div>
            <div>
              <span>Backup</span>
              <strong>{confirmation.backup ?? "None"}</strong>
            </div>
          </div>
          <ActionButton
            presentation={presentation}
            onAction={(a) => onAction({ ...a, payload: { skipDialog: true } })}
            id="I_FINISH"
            variant="default"
            disabled={disabled}
          >
            Finish workflow
          </ActionButton>
        </CardContent>
      </Card>
    </div>
  );
}
