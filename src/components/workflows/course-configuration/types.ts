"use client";

import type { SemanticAction } from "@/workflows/core/types";

export type SendAction = (
  action: Pick<SemanticAction, "id" | "target" | "before" | "after" | "payload">,
) => void;

export type CourseRequirementModel = {
  text: string;
  emphasis: string;
};

export type CourseModel = {
  screen:
    | "brief"
    | "workshop"
    | "board"
    | "tour"
    | "review"
    | "confirmed"
    | "terminal";
  taskBrief?: string;
  workshop?: {
    name: string;
    time: string;
    format: string;
    availability: string;
    description: string;
    status: string;
    requirements: CourseRequirementModel[];
  };
  board?: {
    requirements: CourseRequirementModel[];
    view: string;
    groupBy: string;
    displayOpen: boolean;
    completedCards?: string;
    dueDates?: string;
    cardSize?: string;
    labels?: string;
    sortOrder: string;
    groups: Array<{
      key: string;
      cards: Array<{
        id: string;
        title: string;
        status: string;
        assignee: string;
        priority: string;
        due?: string;
        label?: string;
        completed: boolean;
      }>;
    }>;
    checkFeedback: string;
  };
  tour?: { step: number; total: 6; title: string; body: string };
  feedback?: { title: string; body: string };
  review?: { name: string; time: string; format: string; preparation: string };
  confirmed?: { title: string; name: string; time: string };
};

export type BoardModel = NonNullable<CourseModel["board"]>;
export type TourModel = NonNullable<CourseModel["tour"]>;
export type WorkshopModel = NonNullable<CourseModel["workshop"]>;

export type WorkflowComponentProps = {
  presentation: import("@/workflows/core/types").Presentation;
  onAction: SendAction;
  disabled: boolean;
};
