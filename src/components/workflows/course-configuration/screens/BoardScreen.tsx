"use client";

import { CheckCircle2, ChevronDown, ChevronUp, Info, ListChecks } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { BoardModel, CourseModel, WorkflowComponentProps } from "../types";
import { ActionButton } from "../components/ActionButton";
import { GlobalActions } from "../components/GlobalActions";
import { PracticeBoardVisual } from "../components/PracticeBoardVisual";
import { Requirements } from "../components/Requirements";
import { SettingSelect } from "../components/SettingSelect";

type BoardScreenProps = WorkflowComponentProps & {
  board: BoardModel;
  feedback?: CourseModel["feedback"];
  visualCardSize: string;
};

export function BoardScreen({
  presentation,
  onAction,
  disabled,
  board,
  feedback,
  visualCardSize,
}: BoardScreenProps) {
  return (
    <div className="workflow-stack">
      <Requirements requirements={board.requirements} />
      <div className="course-workspace">
        <div className="course-settings-column">
          <Card className="panel course-controls">
            <CardHeader>
              <CardTitle>Board controls</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="configuration-grid">
                <SettingSelect
                  presentation={presentation}
                  onAction={onAction}
                  id="C_CHANGE_VIEW"
                  target="view"
                  label="View"
                  value={board.view}
                  options={["List", "Board"]}
                  disabled={disabled}
                />
                <SettingSelect
                  presentation={presentation}
                  onAction={onAction}
                  id="C_CHANGE_GROUP_BY"
                  target="groupBy"
                  label="Group cards by"
                  value={board.groupBy}
                  options={["Assignee", "Status"]}
                  disabled={disabled}
                />
                <Collapsible
                  className="display-control-block"
                  open={board.displayOpen}
                >
                  <CollapsibleTrigger asChild>
                    <ActionButton
                      presentation={presentation}
                      onAction={onAction}
                      id={board.displayOpen ? "C_DISPLAY_CLOSE" : "C_DISPLAY_OPEN"}
                      target="display"
                      disabled={disabled}
                      className="display-toggle"
                      ariaExpanded={board.displayOpen}
                      ariaControls="course-display-subcontrols"
                    >
                      Display{" "}
                      {board.displayOpen ? (
                        <ChevronUp aria-hidden="true" />
                      ) : (
                        <ChevronDown aria-hidden="true" />
                      )}
                    </ActionButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent
                    className="display-subcontrols"
                    id="course-display-subcontrols"
                  >
                    <SettingSelect
                      presentation={presentation}
                      onAction={onAction}
                      id="C_CHANGE_COMPLETED_CARDS"
                      target="completedCards"
                      label="Completed cards"
                      value={board.completedCards ?? "Shown"}
                      options={["Shown", "Hidden"]}
                      disabled={disabled}
                    />
                    <SettingSelect
                      presentation={presentation}
                      onAction={onAction}
                      id="C_CHANGE_DUE_DATES"
                      target="dueDates"
                      label="Due dates"
                      value={board.dueDates ?? "Hidden"}
                      options={["Hidden", "Shown"]}
                      disabled={disabled}
                    />
                    <SettingSelect
                      presentation={presentation}
                      onAction={onAction}
                      id="C_CHANGE_CARD_SIZE"
                      target="cardSize"
                      label="Card size"
                      value={board.cardSize ?? "Medium"}
                      options={["Compact", "Medium", "Large"]}
                      disabled={disabled}
                    />
                    <SettingSelect
                      presentation={presentation}
                      onAction={onAction}
                      id="C_CHANGE_LABELS"
                      target="labels"
                      label="Show labels"
                      value={board.labels ?? "Shown"}
                      options={["Shown", "Hidden"]}
                      disabled={disabled}
                    />
                  </CollapsibleContent>
                </Collapsible>
                <SettingSelect
                  presentation={presentation}
                  onAction={onAction}
                  id="C_CHANGE_SORT_ORDER"
                  target="sortOrder"
                  label="Sort cards"
                  value={board.sortOrder}
                  options={["Manual", "Due date", "Priority"]}
                  disabled={disabled}
                />
              </div>
              <div className="workflow-primary-actions course-board-actions">
                <ActionButton
                  presentation={presentation}
                  onAction={onAction}
                  id="C_TOUR_START"
                  variant="secondary"
                  disabled={disabled}
                >
                  <ListChecks aria-hidden="true" />
                  Take quick tour
                </ActionButton>
                <ActionButton
                  presentation={presentation}
                  onAction={onAction}
                  id="C_CHECK_SETUP"
                  variant="default"
                  disabled={disabled}
                >
                  <CheckCircle2 aria-hidden="true" />
                  Check setup
                </ActionButton>
                <ActionButton
                  presentation={presentation}
                  onAction={onAction}
                  id="C_RETURN_WORKSHOP"
                  disabled={disabled}
                >
                  Return to workshop
                </ActionButton>
              </div>
            </CardContent>
          </Card>
          {feedback && (
            <div
              className={`workflow-feedback ${feedback.title === "Workspace ready" ? "success" : ""}`}
              role="status"
            >
              <Info aria-hidden="true" />
              <div>
                <strong>{feedback.title}</strong>
                <p>{feedback.body}</p>
              </div>
            </div>
          )}
        </div>
        <div className="course-board-column">
          <PracticeBoardVisual model={board} cardSize={visualCardSize} />
        </div>
      </div>
      <GlobalActions
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
    </div>
  );
}
