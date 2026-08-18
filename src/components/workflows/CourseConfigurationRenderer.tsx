"use client";

import { useEffect, useRef } from "react";
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Info, LayoutGrid, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import type { Presentation, SemanticAction } from "@/workflows/core/types";

type SendAction = (action: Pick<SemanticAction, "id" | "target" | "before" | "after" | "payload">) => void;

type CourseModel = {
  screen: "brief" | "workshop" | "board" | "tour" | "review" | "confirmed" | "terminal";
  taskBrief?: string;
  workshop?: {
    name: string;
    time: string;
    format: string;
    availability: string;
    description: string;
    status: string;
    requirements: Array<{ label: string; value: string }>;
  };
  board?: {
    requirements: Array<{ label: string; value: string }>;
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

function descriptor(presentation: Presentation, id: string, target?: string) {
  return presentation.actions.find(
    (action) => action.id === id && action.target === target && action.existsInState && action.exposed,
  );
}

function ActionButton({
  presentation,
  onAction,
  id,
  target,
  children,
  variant = "outline",
  disabled = false,
  className,
  ariaExpanded,
  ariaControls,
}: {
  presentation: Presentation;
  onAction: SendAction;
  id: string;
  target?: string;
  children: React.ReactNode;
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
  disabled?: boolean;
  className?: string;
  ariaExpanded?: boolean;
  ariaControls?: string;
}) {
  const action = descriptor(presentation, id, target);
  if (!action) return null;
  return (
    <Button
      type="button"
      className={className}
      variant={variant}
      disabled={disabled || !action.enabled}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      onClick={() => onAction({ id, ...(target ? { target } : {}) })}
    >
      {children}
    </Button>
  );
}

function GlobalActions({ presentation, onAction, disabled }: { presentation: Presentation; onAction: SendAction; disabled: boolean }) {
  return (
    <div className="workflow-global-actions">
      <ActionButton presentation={presentation} onAction={onAction} id="C_FINISH" disabled={disabled}>
        Finish workflow
      </ActionButton>
      <ActionButton presentation={presentation} onAction={onAction} id="C_ABANDON" variant="destructive" disabled={disabled}>
        Cannot complete
      </ActionButton>
    </div>
  );
}

function Requirements({ requirements }: { requirements: Array<{ label: string; value: string }> }) {
  return (
    <section className="requirements" aria-label="Workshop setup requirements">
      <strong className="requirements-title">Practice Board setup for this workshop</strong>
      <ul>
        {requirements.map((item) => (
          <li key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PracticeBoardVisual({ model, cardSize }: { model: NonNullable<CourseModel["board"]>; cardSize: string }) {
  const isBoard = model.view === "Board";
  return (
    <section className={`practice-board-visual ${isBoard ? "board-view" : "list-view"}`} aria-label={`Practice Board, ${model.view} view`}>
      <div className="board-visual-heading">
        <div>
          <span className="eyebrow">Practice Board</span>
          <h2>Project board</h2>
        </div>
        <span className="pill">{model.view} · grouped by {model.groupBy}</span>
      </div>
      <div className={`board-groups card-size-${cardSize.toLowerCase()}`}>
        {model.groups.map((group) => (
          <section className="board-group" key={group.key} aria-label={group.key}>
            <h3>{group.key} <span className="board-count" aria-label={`${group.cards.length} cards`}>{group.cards.length}</span></h3>
            <div className="board-cards">
              {group.cards.map((card) => (
                <article className={`board-card ${card.completed ? "completed" : ""}`} key={card.id}>
                  <div className="board-card-title">{card.title}</div>
                  <div className="board-card-meta">
                    <span><span className="board-meta-label">Status</span>{card.status}</span>
                    <span><span className="board-meta-label">Assignee</span>{card.assignee}</span>
                    <span><span className="board-meta-label">Priority</span>{card.priority}</span>
                  </div>
                  {(card.due || card.label) && (
                    <div className="board-card-extra">
                      {card.due && <span><span className="board-meta-label">Due</span>{card.due}</span>}
                      {card.label && <span><span className="board-meta-label">Label</span>{card.label}</span>}
                    </div>
                  )}
                </article>
              ))}
              {group.cards.length === 0 && <p className="muted board-empty">No cards in this group.</p>}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

function SettingSelect({
  presentation,
  onAction,
  id,
  target,
  label,
  value,
  options,
  disabled,
}: {
  presentation: Presentation;
  onAction: SendAction;
  id: string;
  target: string;
  label: string;
  value: string;
  options: readonly string[];
  disabled: boolean;
}) {
  const action = descriptor(presentation, id, target);
  if (!action) return null;
  return (
    <label className="workflow-control-field">
      <span>{label}</span>
      <NativeSelect
        aria-label={label}
        value={value}
        disabled={disabled || !action.enabled}
        onChange={(event) => {
          const next = event.currentTarget.value;
          if (next !== value) onAction({ id, target, before: value, after: next });
        }}
      >
        {options.map((option) => <NativeSelectOption key={option} value={option}>{option}</NativeSelectOption>)}
      </NativeSelect>
    </label>
  );
}

function CourseTourDialog({
  presentation,
  onAction,
  disabled,
  tour,
}: {
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
  tour: NonNullable<CourseModel["tour"]>;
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
      <div className="tour-progress">Quick tour · {tour.step} of {tour.total}</div>
      <h2 id="course-tour-title">{tour.title}</h2>
      <p id="course-tour-description">{tour.body}</p>
      <div className="tour-actions">
        <ActionButton presentation={presentation} onAction={onAction} id="C_TOUR_PREVIOUS" disabled={disabled}>Previous</ActionButton>
        <ActionButton presentation={presentation} onAction={onAction} id="C_TOUR_NEXT" variant="default" disabled={disabled}>Next</ActionButton>
        <ActionButton presentation={presentation} onAction={onAction} id="C_TOUR_FINISH" variant="default" disabled={disabled}>Finish tour</ActionButton>
        <ActionButton presentation={presentation} onAction={onAction} id="C_TOUR_EXIT" variant="ghost" disabled={disabled}>Exit tour</ActionButton>
      </div>
    </section>
  );
}

export function CourseConfigurationRenderer({ presentation, onAction, disabled }: { presentation: Presentation; onAction: SendAction; disabled: boolean }) {
  const model = presentation.viewModel as unknown as CourseModel;
  const state = presentation.stateParameters as Record<string, unknown>;
  const visualCardSize = typeof state.cardSize === "string" ? state.cardSize : "Medium";

  if (model.screen === "brief") {
    return (
      <div className="workflow-stack">
        <Card className="panel task-brief-card">
          <CardHeader>
            {/* <BookOpen aria-hidden="true" className="mt-0.5 shrink-0" size={18} /> */}
            <div>
              <span className="eyebrow">Workshop preparation</span>
              <CardTitle className="mt-2 text-3xl font-bold tracking-tight">Project Boards Basics</CardTitle>
              <div className="muted mt-1 font-medium">Thursday &middot; 14:00</div>
            </div>
          </CardHeader>
          <CardContent>
            <h3 className="mb-2 font-bold text-foreground">Your task</h3>
            <div className="lead task-copy mb-2 grid gap-3">
              <p>Prepare for and enroll in <strong>Project Boards Basics</strong> on Thursday at <strong>14:00</strong>. Use the course site to make sure your <strong>Practice Board</strong> is ready for the workshop, then enroll.</p>
              <p><em>This is a simulation; no real enrollment will occur.</em></p>
              <p>When you are satisfied that the task is complete, use <strong>Finish workflow</strong>.</p>
            </div>
            <div className="flex justify-end mt-4">
              <ActionButton presentation={presentation} onAction={onAction} id="C_BEGIN" variant="default" disabled={disabled}>Begin</ActionButton>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (model.screen === "workshop" && model.workshop) {
    const isReady = model.workshop.status === "Workspace ready";
    return (
      <div className="workflow-stack">
        <Card className="panel workshop-card">
          <CardHeader>
            <span className="eyebrow">Workshop</span>
            <h2 className="workshop-name">{model.workshop.name}</h2>
            <div className="workshop-meta-row">
              <span>{model.workshop.time}</span>
              <span>{model.workshop.format}</span>
              <span>{model.workshop.availability}</span>
            </div>
          </CardHeader>
          <CardContent>
            <p className="muted workshop-description">{model.workshop.description}</p>
            <div className="workshop-status-section">
              <span className="workshop-status-label">Preparation status</span>
              <span className={`status-chip ${isReady ? "ready" : ""}`}>
                {isReady ? "✓ " : ""}{model.workshop.status}
              </span>
            </div>
            <Requirements requirements={model.workshop.requirements} />
            {model.feedback && (
              <div className="workflow-feedback" role="status">
                <Info aria-hidden="true" />
                <div><strong>{model.feedback.title}</strong><p>{model.feedback.body}</p></div>
              </div>
            )}
            <div className="workflow-primary-actions">
              <ActionButton presentation={presentation} onAction={onAction} id="C_OPEN_BOARD" variant="default" disabled={disabled}>Open Practice Board</ActionButton>
              <ActionButton presentation={presentation} onAction={onAction} id="C_ENROLL_ATTEMPT" variant="secondary" disabled={disabled}>Enroll</ActionButton>
            </div>
          </CardContent>
        </Card>
        <GlobalActions presentation={presentation} onAction={onAction} disabled={disabled} />
      </div>
    );
  }

  if ((model.screen === "board" || model.screen === "tour") && model.board) {
    const board = model.board;
    const boardVisual = <PracticeBoardVisual model={board} cardSize={visualCardSize} />;

    if (model.screen === "tour") {
      return (
        <div className="workflow-stack">
          <Requirements requirements={board.requirements} />
          <div className="tour-underlay">{boardVisual}</div>
          {model.tour && (
            <CourseTourDialog presentation={presentation} onAction={onAction} disabled={disabled} tour={model.tour} />
          )}
          <GlobalActions presentation={presentation} onAction={onAction} disabled={disabled} />
        </div>
      );
    }

    return (
      <div className="workflow-stack">
        <Requirements requirements={board.requirements} />
        <div className="course-workspace">
          <div className="course-settings-column">
            <Card className="panel course-controls">
              <CardHeader><CardTitle>Board controls</CardTitle></CardHeader>
              <CardContent>
                <div className="configuration-grid">
                  <SettingSelect presentation={presentation} onAction={onAction} id="C_CHANGE_VIEW" target="view" label="View" value={board.view} options={["List", "Board"]} disabled={disabled} />
                  <SettingSelect presentation={presentation} onAction={onAction} id="C_CHANGE_GROUP_BY" target="groupBy" label="Group cards by" value={board.groupBy} options={["Assignee", "Status"]} disabled={disabled} />
                  <Collapsible className="display-control-block" open={board.displayOpen}>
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
                        Display {board.displayOpen ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
                      </ActionButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="display-subcontrols" id="course-display-subcontrols">
                      <SettingSelect presentation={presentation} onAction={onAction} id="C_CHANGE_COMPLETED_CARDS" target="completedCards" label="Completed cards" value={board.completedCards ?? "Shown"} options={["Shown", "Hidden"]} disabled={disabled} />
                      <SettingSelect presentation={presentation} onAction={onAction} id="C_CHANGE_DUE_DATES" target="dueDates" label="Due dates" value={board.dueDates ?? "Hidden"} options={["Hidden", "Shown"]} disabled={disabled} />
                      <SettingSelect presentation={presentation} onAction={onAction} id="C_CHANGE_CARD_SIZE" target="cardSize" label="Card size" value={board.cardSize ?? "Medium"} options={["Compact", "Medium", "Large"]} disabled={disabled} />
                      <SettingSelect presentation={presentation} onAction={onAction} id="C_CHANGE_LABELS" target="labels" label="Show labels" value={board.labels ?? "Shown"} options={["Shown", "Hidden"]} disabled={disabled} />
                    </CollapsibleContent>
                  </Collapsible>
                  <SettingSelect presentation={presentation} onAction={onAction} id="C_CHANGE_SORT_ORDER" target="sortOrder" label="Sort cards" value={board.sortOrder} options={["Manual", "Due date", "Priority"]} disabled={disabled} />
                </div>
                <div className="workflow-primary-actions course-board-actions">
                  <ActionButton presentation={presentation} onAction={onAction} id="C_TOUR_START" variant="secondary" disabled={disabled}><ListChecks aria-hidden="true" />Take quick tour</ActionButton>
                  <ActionButton presentation={presentation} onAction={onAction} id="C_CHECK_SETUP" variant="default" disabled={disabled}><CheckCircle2 aria-hidden="true" />Check setup</ActionButton>
                  <ActionButton presentation={presentation} onAction={onAction} id="C_RETURN_WORKSHOP" disabled={disabled}>Return to workshop</ActionButton>
                </div>
              </CardContent>
            </Card>
            {model.feedback && (
              <div className={`workflow-feedback ${model.feedback.title === "Workspace ready" ? "success" : ""}`} role="status">
                <Info aria-hidden="true" />
                <div><strong>{model.feedback.title}</strong><p>{model.feedback.body}</p></div>
              </div>
            )}
          </div>
          <div className="course-board-column">{boardVisual}</div>
        </div>
        <GlobalActions presentation={presentation} onAction={onAction} disabled={disabled} />
      </div>
    );
  }

  if (model.screen === "review" && model.review) {
    return (
      <div className="workflow-stack">
        <Card className="panel review-card">
          <CardHeader><span className="eyebrow">Enrollment review</span><CardTitle>{model.review.name}</CardTitle></CardHeader>
          <CardContent>
            <dl className="review-list">
              <div><dt>Time</dt><dd>{model.review.time}</dd></div>
              <div><dt>Format</dt><dd>{model.review.format}</dd></div>
              <div><dt>Preparation</dt><dd>{model.review.preparation}</dd></div>
            </dl>
            <div className="workflow-primary-actions">
              <ActionButton presentation={presentation} onAction={onAction} id="C_CONFIRM_ENROLLMENT" variant="default" disabled={disabled}>Confirm enrollment</ActionButton>
              <ActionButton presentation={presentation} onAction={onAction} id="C_REVIEW_BACK" disabled={disabled}>Back</ActionButton>
            </div>
          </CardContent>
        </Card>
        <GlobalActions presentation={presentation} onAction={onAction} disabled={disabled} />
      </div>
    );
  }

  if (model.screen === "confirmed" && model.confirmed) {
    return (
      <div className="workflow-stack">
        <Card className="panel success-card">
          <CardHeader><CheckCircle2 aria-hidden="true" /><CardTitle>{model.confirmed.title}</CardTitle></CardHeader>
          <CardContent>
            <h2>{model.confirmed.name}</h2>
            <p>{model.confirmed.time}</p>
            <ActionButton presentation={presentation} onAction={onAction} id="C_FINISH" variant="default" disabled={disabled}>Finish workflow</ActionButton>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <Card className="panel"><LayoutGrid aria-hidden="true" /><p>This workflow has ended.</p></Card>;
}
