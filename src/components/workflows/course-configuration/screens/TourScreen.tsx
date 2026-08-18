"use client";

import type { BoardModel, TourModel, WorkflowComponentProps } from "../types";
import { CourseTourDialog } from "../components/CourseTourDialog";
import { GlobalActions } from "../components/GlobalActions";
import { PracticeBoardVisual } from "../components/PracticeBoardVisual";
import { Requirements } from "../components/Requirements";

type TourScreenProps = WorkflowComponentProps & {
  board: BoardModel;
  tour?: TourModel;
  visualCardSize: string;
};

export function TourScreen({
  presentation,
  onAction,
  disabled,
  board,
  tour,
  visualCardSize,
}: TourScreenProps) {
  return (
    <div className="workflow-stack">
      <Requirements requirements={board.requirements} />
      <div className="tour-underlay">
        <PracticeBoardVisual model={board} cardSize={visualCardSize} />
      </div>
      {tour && (
        <CourseTourDialog
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
          tour={tour}
        />
      )}
      <GlobalActions
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
    </div>
  );
}
