"use client";

import { CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CourseModel, WorkflowComponentProps } from "../types";
import { ActionButton } from "../components/ActionButton";

type EnrollmentConfirmedScreenProps = WorkflowComponentProps & {
  confirmed: NonNullable<CourseModel["confirmed"]>;
};

export function EnrollmentConfirmedScreen({
  presentation,
  onAction,
  disabled,
  confirmed,
}: EnrollmentConfirmedScreenProps) {
  return (
    <div className="workflow-stack">
      <Card className="panel success-card">
        <CardHeader>
          <CheckCircle2 aria-hidden="true" />
          <CardTitle>{confirmed.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <h2>{confirmed.name}</h2>
          <p className="mb-4">{confirmed.time}</p>
          <ActionButton
            presentation={presentation}
            onAction={onAction}
            id="C_FINISH"
            variant="default"
            payload={{ skipDialog: true }}
            disabled={disabled}
          >
            Finish workflow
          </ActionButton>
        </CardContent>
      </Card>
    </div>
  );
}
