"use client";

import { useEffect, useRef } from "react";
import type { Presentation } from "@/workflows/core/types";
import type { SendAction, TourModel } from "../types";
import { ActionButton } from "./ActionButton";

export function CourseTourDialog({
  presentation,
  onAction,
  disabled,
  tour,
}: {
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
  tour: TourModel;
}) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
  }, [tour.step]);

  return (
    <section
      ref={dialogRef}
      className="tour-overlay-card"
      role="dialog"
      aria-labelledby="course-tour-title"
      aria-describedby="course-tour-description"
      tabIndex={-1}
    >
      <div className="tour-progress">
        Quick tour · {tour.step} of {tour.total}
      </div>
      <h2 id="course-tour-title">{tour.title}</h2>
      <p id="course-tour-description">{tour.body}</p>
      <div className="tour-actions">
        <ActionButton
          presentation={presentation}
          onAction={onAction}
          id="C_TOUR_PREVIOUS"
          disabled={disabled}
        >
          Previous
        </ActionButton>
        <ActionButton
          presentation={presentation}
          onAction={onAction}
          id="C_TOUR_NEXT"
          variant="default"
          disabled={disabled}
        >
          Next
        </ActionButton>
        <ActionButton
          presentation={presentation}
          onAction={onAction}
          id="C_TOUR_FINISH"
          variant="default"
          disabled={disabled}
        >
          Finish tour
        </ActionButton>
        <ActionButton
          presentation={presentation}
          onAction={onAction}
          id="C_TOUR_EXIT"
          variant="ghost"
          disabled={disabled}
        >
          Exit tour
        </ActionButton>
      </div>
    </section>
  );
}
