"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CourseModel, WorkflowComponentProps } from "../types";
import { ActionButton } from "../components/ActionButton";
import { GlobalActions } from "../components/GlobalActions";

type EnrollmentReviewScreenProps = WorkflowComponentProps & {
  review: NonNullable<CourseModel["review"]>;
};

export function EnrollmentReviewScreen({
  presentation,
  onAction,
  disabled,
  review,
}: EnrollmentReviewScreenProps) {
  return (
    <div className="workflow-stack">
      <Card className="panel review-card">
        <CardHeader>
          <span className="eyebrow">Enrollment review</span>
          <CardTitle>{review.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="review-list">
            <div>
              <dt>Time</dt>
              <dd>{review.time}</dd>
            </div>
            <div>
              <dt>Format</dt>
              <dd>{review.format}</dd>
            </div>
            <div>
              <dt>Preparation</dt>
              <dd>{review.preparation}</dd>
            </div>
          </dl>
          <div className="workflow-primary-actions">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_CONFIRM_ENROLLMENT"
              variant="default"
              disabled={disabled}
            >
              Confirm enrollment
            </ActionButton>
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_REVIEW_BACK"
              disabled={disabled}
            >
              Back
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
