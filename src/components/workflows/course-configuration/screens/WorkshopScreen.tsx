"use client";

import { Info } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { CourseModel, WorkflowComponentProps, WorkshopModel } from "../types";
import { ActionButton } from "../components/ActionButton";
import { GlobalActions } from "../components/GlobalActions";
import { Requirements } from "../components/Requirements";

type WorkshopScreenProps = WorkflowComponentProps & {
  workshop: WorkshopModel;
  feedback?: CourseModel["feedback"];
};

export function WorkshopScreen({
  presentation,
  onAction,
  disabled,
  workshop,
  feedback,
}: WorkshopScreenProps) {
  const isReady = workshop.status === "Workspace ready";
  return (
    <div className="workflow-stack">
      <Card className="panel ">
        <CardHeader>
          <span className="eyebrow">Workshop</span>
          <h2 className="workshop-name">{workshop.name}</h2>
          <div className="workshop-meta-row">
            <span>{workshop.time}</span>
            <span>{workshop.format}</span>
            <span>{workshop.availability}</span>
          </div>
        </CardHeader>
        <CardContent>
          <p className="muted workshop-description">{workshop.description}</p>
          <div className="workshop-status-section">
            <span className="workshop-status-label">Preparation status</span>
            <span className={`status-chip ${isReady ? "ready" : ""}`}>
              {isReady ? "✓ " : ""}
              {workshop.status}
            </span>
          </div>
          <Requirements requirements={workshop.requirements} />
          {feedback && (
            <div className="workflow-feedback" role="status">
              <Info aria-hidden="true" />
              <div>
                <strong>{feedback.title}</strong>
                <p>{feedback.body}</p>
              </div>
            </div>
          )}
          <div className="workflow-primary-actions justify-end">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_OPEN_BOARD"
              variant="default"
              disabled={disabled}
            >
              Open Practice Board
            </ActionButton>
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_ENROLL_ATTEMPT"
              variant="secondary"
              disabled={disabled}
            >
              Enroll
            </ActionButton>
          </div>
        </CardContent>
      </Card>
      <GlobalActions
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
    </div>
  );
}
