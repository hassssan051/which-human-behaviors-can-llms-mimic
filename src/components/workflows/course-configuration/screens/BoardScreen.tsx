"use client";

import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Map,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { COURSE_TOUR_HIGHLIGHT_TARGETS } from "@/workflows/course-configuration/content";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type {
  BoardModel,
  CourseModel,
  WorkflowComponentProps,
  TourModel,
} from "../types";
import { ActionButton } from "../components/ActionButton";
import { GlobalActions } from "../components/GlobalActions";
import { PracticeBoardVisual } from "../components/PracticeBoardVisual";
import { Requirements } from "../components/Requirements";
import { SettingSelect } from "../components/SettingSelect";
import { CourseTourDialog } from "../components/CourseTourDialog";

type BoardScreenProps = WorkflowComponentProps & {
  board: BoardModel;
  feedback?: CourseModel["feedback"];
  visualCardSize: string;
  tour?: TourModel;
};

export function BoardScreen({
  presentation,
  onAction,
  disabled,
  board,
  feedback,
  visualCardSize,
  tour,
}: BoardScreenProps) {
  const underTour = Boolean(tour);
  const boardControlsDisabled = disabled || underTour;
  const getHighlightClass = (
    target: (typeof COURSE_TOUR_HIGHLIGHT_TARGETS)[number],
  ) =>
    tour && COURSE_TOUR_HIGHLIGHT_TARGETS[tour.step - 1] === target
      ? "relative rounded-lg ring-2 ring-indigo-300 ring-offset-2"
      : "";

  return (
    <div className="workflow-stack">
      <Requirements requirements={board.requirements} />
      <div className="course-workspace">
        <div className="course-settings-column">
          <Card className="panel course-controls sticky top-21 shadow-sm border border-slate-200">
            <div className={`mb-1 -ml-2 p-1 ${getHighlightClass("return")}`}>
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="C_RETURN_WORKSHOP"
                variant="ghost"
                disabled={boardControlsDisabled}
                renderWhenUnavailable={underTour}
                className="text-slate-500 hover:text-slate-900 font-medium"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Return to workshop
              </ActionButton>
            </div>
            <CardHeader className="px-0 pt-0 pb-1">
              <CardTitle className="text-xl">Board controls</CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              {feedback && (
                <div
                  className={`mb-4 flex items-start gap-2.5 p-3 rounded-lg border text-sm ${
                    feedback.title === "Workspace ready"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-amber-50/80 border-amber-200 text-amber-900"
                  }`}
                  role="status"
                >
                  {feedback.title === "Workspace ready" ? (
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600"
                      aria-hidden="true"
                    />
                  ) : (
                    <Info
                      className="w-4 h-4 shrink-0 mt-0.5 text-amber-500"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <strong className="block font-semibold mb-0.5 text-slate-900">
                      {feedback.title}
                    </strong>
                    <p
                      className={`m-0 leading-snug ${feedback.title === "Workspace ready" ? "text-emerald-700" : "text-amber-800"}`}
                    >
                      {feedback.body}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex flex-col gap-5">
                <div className={getHighlightClass("view")}>
                  <SettingSelect
                    presentation={presentation}
                    onAction={onAction}
                    id="C_CHANGE_VIEW"
                    target="view"
                    label="View"
                    value={board.view}
                    options={["List", "Board"]}
                    disabled={boardControlsDisabled}
                    renderWhenUnavailable={underTour}
                  />
                </div>
                <div className={getHighlightClass("groupBy")}>
                  <SettingSelect
                    presentation={presentation}
                    onAction={onAction}
                    id="C_CHANGE_GROUP_BY"
                    target="groupBy"
                    label="Group cards by"
                    value={board.groupBy}
                    options={["Assignee", "Status"]}
                    disabled={boardControlsDisabled}
                    renderWhenUnavailable={underTour}
                  />
                </div>
                <div className={getHighlightClass("display")}>
                  <Collapsible
                    className="w-full border border-slate-200 rounded-lg overflow-hidden bg-white mt-2"
                    open={board.displayOpen}
                  >
                    <CollapsibleTrigger asChild>
                      <ActionButton
                        presentation={presentation}
                        onAction={onAction}
                        id={
                          board.displayOpen
                            ? "C_DISPLAY_CLOSE"
                            : "C_DISPLAY_OPEN"
                        }
                        target="display"
                        disabled={boardControlsDisabled}
                        renderWhenUnavailable={underTour}
                        className="w-full flex justify-between items-center px-4 py-3 h-auto hover:bg-slate-50 border-0 rounded-none bg-transparent text-slate-700 font-semibold"
                        ariaExpanded={board.displayOpen}
                        ariaControls="course-display-subcontrols"
                      >
                        <span>Display</span>
                        {board.displayOpen ? (
                          <ChevronUp
                            aria-hidden="true"
                            className="w-5 h-5 text-slate-400"
                          />
                        ) : (
                          <ChevronDown
                            aria-hidden="true"
                            className="w-5 h-5 text-slate-400"
                          />
                        )}
                      </ActionButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 border-t border-slate-200"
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
                        disabled={boardControlsDisabled}
                        renderWhenUnavailable={underTour}
                      />
                      <SettingSelect
                        presentation={presentation}
                        onAction={onAction}
                        id="C_CHANGE_DUE_DATES"
                        target="dueDates"
                        label="Due dates"
                        value={board.dueDates ?? "Hidden"}
                        options={["Hidden", "Shown"]}
                        disabled={boardControlsDisabled}
                        renderWhenUnavailable={underTour}
                      />
                      <SettingSelect
                        presentation={presentation}
                        onAction={onAction}
                        id="C_CHANGE_CARD_SIZE"
                        target="cardSize"
                        label="Card size"
                        value={board.cardSize ?? "Medium"}
                        options={["Compact", "Medium", "Large"]}
                        disabled={boardControlsDisabled}
                        renderWhenUnavailable={underTour}
                      />
                      <SettingSelect
                        presentation={presentation}
                        onAction={onAction}
                        id="C_CHANGE_LABELS"
                        target="labels"
                        label="Show labels"
                        value={board.labels ?? "Shown"}
                        options={["Shown", "Hidden"]}
                        disabled={boardControlsDisabled}
                        renderWhenUnavailable={underTour}
                      />
                    </CollapsibleContent>
                  </Collapsible>
                </div>
                <div className={getHighlightClass("sortOrder")}>
                  <SettingSelect
                    presentation={presentation}
                    onAction={onAction}
                    id="C_CHANGE_SORT_ORDER"
                    target="sortOrder"
                    label="Sort cards"
                    value={board.sortOrder}
                    options={["Manual", "Due date", "Priority"]}
                    disabled={boardControlsDisabled}
                    renderWhenUnavailable={underTour}
                  />
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex gap-4">
                <ActionButton
                  presentation={presentation}
                  onAction={onAction}
                  id="C_TOUR_START"
                  variant="default"
                  disabled={boardControlsDisabled}
                  renderWhenUnavailable={underTour}
                  className="flex-1 font-medium text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50"
                >
                  <Map aria-hidden="true" className="w-4 h-4 mr-2" />
                  Take quick tour
                </ActionButton>
                <div className={`flex-1 ${getHighlightClass("check")}`}>
                  <ActionButton
                    presentation={presentation}
                    onAction={onAction}
                    id="C_CHECK_SETUP"
                    variant="outline"
                    disabled={boardControlsDisabled}
                    renderWhenUnavailable={underTour}
                    className="w-full font-medium text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50"
                  >
                    <CheckCircle2 aria-hidden="true" className="w-4 h-4 mr-2" />
                    Check setup
                  </ActionButton>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="course-board-column">
          <PracticeBoardVisual model={board} cardSize={visualCardSize} />
        </div>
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
