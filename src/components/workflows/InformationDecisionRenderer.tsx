"use client";

import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Filter,
  MapPin,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { Presentation, SemanticAction } from "@/workflows/core/types";

type SendAction = (
  action: Pick<
    SemanticAction,
    "id" | "target" | "before" | "after" | "payload"
  >,
) => void;

type RoomSummary = {
  id: string;
  name: string;
  building: string;
  floor: string;
  capacity: string;
  roomType: string;
  shortlisted?: boolean;
  primaryMarker?: string | null;
  backupMarker?: string | null;
};
type InformationModel = {
  screen:
    | "brief"
    | "finder"
    | "details"
    | "shortlist"
    | "review"
    | "confirmed"
    | "terminal";
  taskBrief?: string;
  requirements?: Array<{ kind: string; text: string }>;
  meetingBriefOpen?: boolean;
  filters?: Record<string, string>;
  filterOptions?: Record<string, string[]>;
  resultCount?: number;
  emptyMessage?: string | null;
  rooms?: RoomSummary[];
  shortlistCount?: number;
  selectionMode?: "primary" | "backup";
  reviewReturnAvailable?: boolean;
  primaryRoom?: RoomSummary | null;
  backupRoom?: RoomSummary | null;
  detail?: RoomSummary & {
    sections: Array<{
      id: string;
      label: string;
      expanded: boolean;
      fields: Array<{ key: string; label: string; value: string }>;
    }>;
  };
  review?: {
    time: string;
    primary: string | null;
    backup: string | null;
    backupExplanation: string;
  };
  confirmation?: {
    title: string;
    time: string;
    primary: string | null;
    backup: string | null;
  };
};

const FILTER_LABELS: Record<string, string> = {
  capacity: "Capacity",
  building: "Building",
  roomType: "Room type",
  video: "Integrated video calling",
  stepFree: "Step-free access",
};

function descriptor(presentation: Presentation, id: string, target?: string) {
  return presentation.actions.find(
    (action) =>
      action.id === id &&
      action.target === target &&
      action.existsInState &&
      action.exposed,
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
}: {
  presentation: Presentation;
  onAction: SendAction;
  id: string;
  target?: string;
  children: React.ReactNode;
  variant?:
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | "destructive"
    | "link";
  disabled?: boolean;
  className?: string;
}) {
  const action = descriptor(presentation, id, target);
  if (!action) return null;
  return (
    <Button
      variant={variant}
      className={className}
      disabled={disabled || !action.enabled}
      onClick={() => onAction({ id, ...(target ? { target } : {}) })}
    >
      {children}
    </Button>
  );
}

function GlobalActions({
  presentation,
  onAction,
  disabled,
}: {
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
}) {
  return (
    <div className="workflow-global-actions">
      <ActionButton
        presentation={presentation}
        onAction={onAction}
        id="I_FINISH"
        disabled={disabled}
      >
        Finish workflow
      </ActionButton>
      <ActionButton
        presentation={presentation}
        onAction={onAction}
        id="I_ABANDON"
        variant="destructive"
        disabled={disabled}
      >
        Cannot complete
      </ActionButton>
    </div>
  );
}

function MeetingBrief({
  model,
  presentation,
  onAction,
  disabled,
}: {
  model: InformationModel;
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
}) {
  const toggle = descriptor(presentation, "I_TOGGLE_BRIEF", "meeting_brief");
  if (!toggle) return null;
  return (
    <Collapsible className="meeting-brief-shell" open={model.meetingBriefOpen}>
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          disabled={disabled || !toggle.enabled}
          onClick={() =>
            onAction({ id: "I_TOGGLE_BRIEF", target: "meeting_brief" })
          }
        >
          {model.meetingBriefOpen ? (
            <ChevronUp aria-hidden="true" />
          ) : (
            <ChevronDown aria-hidden="true" />
          )}
          {model.meetingBriefOpen ? "Hide meeting brief" : "Show meeting brief"}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Card className="meeting-brief-card">
          <CardContent>
            <p className="task-copy">{model.taskBrief}</p>
            {model.requirements && (
              <div className="meeting-requirements">
                <div>
                  <strong>Required</strong>
                  <ul>
                    {model.requirements
                      .filter((item) => item.kind === "Required")
                      .map((item) => (
                        <li key={item.text}>{item.text}</li>
                      ))}
                  </ul>
                </div>
                <div>
                  <strong>Strongly preferred</strong>
                  <ul>
                    {model.requirements
                      .filter((item) => item.kind !== "Required")
                      .map((item) => (
                        <li key={item.text}>{item.text}</li>
                      ))}
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </CollapsibleContent>
    </Collapsible>
  );
}

function RoomCard({
  room,
  model,
  presentation,
  onAction,
  disabled,
  showDetails = true,
}: {
  room: RoomSummary;
  model: InformationModel;
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
  showDetails?: boolean;
}) {
  const selectionId =
    model.selectionMode === "backup" ? "I_SELECT_BACKUP" : "I_SELECT_PRIMARY";
  const selectionLabel =
    model.selectionMode === "backup" ? "Select as backup" : "Select as primary";
  return (
    <Card className="room-card">
      <CardHeader>
        <div className="room-title-row">
          <div>
            <CardTitle>{room.name}</CardTitle>
            <div className="room-location">
              <MapPin aria-hidden="true" />
              {room.building} · {room.floor}
            </div>
          </div>
          <div className="room-markers">
            {room.primaryMarker && (
              <span className="pill">{room.primaryMarker}</span>
            )}
            {room.backupMarker && (
              <span className="pill">{room.backupMarker}</span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="room-summary">
          <span>
            <Users aria-hidden="true" />
            Capacity {room.capacity.replace(" people", "")}
          </span>
          <span>{room.roomType}</span>
        </div>
        <div className="room-card-actions">
          {showDetails && (
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="I_VIEW_DETAILS"
              target={room.id}
              disabled={disabled}
            >
              View details
            </ActionButton>
          )}
          <ActionButton
            presentation={presentation}
            onAction={onAction}
            id={room.shortlisted ? "I_SHORTLIST_REMOVE" : "I_SHORTLIST_ADD"}
            target={room.id}
            variant="secondary"
            disabled={disabled}
          >
            {room.shortlisted ? "Remove from shortlist" : "Shortlist"}
          </ActionButton>
          <ActionButton
            presentation={presentation}
            onAction={onAction}
            id={selectionId}
            target={room.id}
            variant="default"
            disabled={disabled}
          >
            {selectionLabel}
          </ActionButton>
        </div>
      </CardContent>
    </Card>
  );
}

export function InformationDecisionRenderer({
  presentation,
  onAction,
  disabled,
}: {
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
}) {
  const model = presentation.viewModel as unknown as InformationModel;

  if (model.screen === "brief")
    return (
      <div className="workflow-stack">
        <Card className="panel task-brief-card">
          <CardHeader>
            <Bookmark aria-hidden="true" />
            <CardTitle>Find a room</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="lead task-copy">{model.taskBrief}</p>
            {model.requirements && (
              <div className="meeting-requirements">
                <div>
                  <strong>Required</strong>
                  <ul>
                    {model.requirements
                      .filter((item) => item.kind === "Required")
                      .map((item) => (
                        <li key={item.text}>{item.text}</li>
                      ))}
                  </ul>
                </div>
                <div>
                  <strong>Strongly preferred</strong>
                  <ul>
                    {model.requirements
                      .filter((item) => item.kind !== "Required")
                      .map((item) => (
                        <li key={item.text}>{item.text}</li>
                      ))}
                  </ul>
                </div>
              </div>
            )}
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="I_BEGIN"
              variant="default"
              disabled={disabled}
            >
              Begin
            </ActionButton>
          </CardContent>
        </Card>
      </div>
    );

  if (model.screen === "finder")
    return (
      <div className="workflow-stack">
        <MeetingBrief
          model={model}
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
        <Card className="panel room-finder-controls">
          <CardHeader>
            <div className="workflow-card-heading">
              <div>
                <span className="eyebrow">Room Finder</span>
                <CardTitle>
                  {model.selectionMode === "backup"
                    ? "Choose an optional backup room"
                    : model.reviewReturnAvailable
                      ? "Change primary room"
                      : "Available rooms"}
                </CardTitle>
              </div>
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="I_OPEN_SHORTLIST"
                disabled={disabled}
              >
                <Bookmark aria-hidden="true" />
                Shortlist ({model.shortlistCount ?? 0})
              </ActionButton>
            </div>
          </CardHeader>
          <CardContent>
            <div className="filter-grid">
              {Object.entries(model.filters ?? {}).map(([filterId, value]) => {
                const action = descriptor(
                  presentation,
                  "I_SET_FILTER",
                  filterId,
                );
                if (!action) return null;
                const options = model.filterOptions?.[filterId] ?? [];
                return (
                  <label className="workflow-control-field" key={filterId}>
                    <span>{FILTER_LABELS[filterId] ?? filterId}</span>
                    <NativeSelect
                      aria-label={FILTER_LABELS[filterId] ?? filterId}
                      value={value}
                      disabled={disabled || !action.enabled}
                      onChange={(event) => {
                        const next = event.currentTarget.value;
                        if (next !== value)
                          onAction({
                            id: "I_SET_FILTER",
                            target: filterId,
                            after: next,
                          });
                      }}
                    >
                      {options.map((option) => (
                        <NativeSelectOption key={option} value={option}>
                          {option}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </label>
                );
              })}
            </div>
            <div className="filter-status">
              <span>
                <Filter aria-hidden="true" />
                {model.resultCount ?? 0} rooms shown
              </span>
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="I_CLEAR_FILTER"
                target="all"
                variant="ghost"
                disabled={disabled}
              >
                Clear filters
              </ActionButton>
            </div>
            {model.emptyMessage && (
              <div className="workflow-feedback" role="status">
                <div>
                  <strong>{model.emptyMessage.split(". ")[0]}.</strong>
                  <p>{model.emptyMessage.split(". ").slice(1).join(". ")}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        <div className="room-grid">
          {(model.rooms ?? []).map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              model={model}
              presentation={presentation}
              onAction={onAction}
              disabled={disabled}
            />
          ))}
        </div>
        {model.reviewReturnAvailable && (
          <div className="workflow-primary-actions">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="I_RETURN_REVIEW"
              variant="secondary"
              disabled={disabled}
            >
              Return to reservation review
            </ActionButton>
          </div>
        )}
        <GlobalActions
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
      </div>
    );

  if (model.screen === "details" && model.detail) {
    const detail = model.detail;
    return (
      <div className="workflow-stack">
        <MeetingBrief
          model={model}
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
        <Card className="panel room-detail-card">
          <CardHeader>
            <div className="room-title-row">
              <div>
                <span className="eyebrow">Room details</span>
                <CardTitle>{detail.name}</CardTitle>
                <div className="room-location">
                  <MapPin aria-hidden="true" />
                  {detail.building} · {detail.floor}
                </div>
              </div>
              <div className="room-markers">
                {detail.primaryMarker && (
                  <span className="pill">{detail.primaryMarker}</span>
                )}
                {detail.backupMarker && (
                  <span className="pill">{detail.backupMarker}</span>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="room-summary detail-summary">
              <span>
                <Users aria-hidden="true" />
                Capacity {detail.capacity.replace(" people", "")}
              </span>
              <span>{detail.roomType}</span>
            </div>
            <div className="room-detail-sections">
              {detail.sections.map((section) => (
                <Accordion
                  className="room-detail-section"
                  key={section.id}
                  type="single"
                  collapsible
                  value={section.expanded ? section.id : ""}
                  onValueChange={() =>
                    onAction({
                      id: section.expanded
                        ? "I_CLOSE_SECTION"
                        : "I_OPEN_SECTION",
                      target: section.id,
                    })
                  }
                >
                  <AccordionItem value={section.id} className="border-0">
                    <AccordionTrigger
                      className="section-toggle"
                      disabled={disabled}
                    >
                      <span>{section.label}</span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <dl>
                        {section.fields.map((field) => (
                          <div key={field.key}>
                            <dt>{field.label}</dt>
                            <dd>{field.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              ))}
            </div>
            <div className="room-card-actions">
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id={
                  detail.shortlisted ? "I_SHORTLIST_REMOVE" : "I_SHORTLIST_ADD"
                }
                target={detail.id}
                variant="secondary"
                disabled={disabled}
              >
                {detail.shortlisted ? "Remove from shortlist" : "Shortlist"}
              </ActionButton>
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id={
                  model.selectionMode === "backup"
                    ? "I_SELECT_BACKUP"
                    : "I_SELECT_PRIMARY"
                }
                target={detail.id}
                variant="default"
                disabled={disabled}
              >
                {model.selectionMode === "backup"
                  ? "Select as backup"
                  : "Select as primary"}
              </ActionButton>
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="I_BACK_ROOMS"
                disabled={disabled}
              >
                Back to rooms
              </ActionButton>
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="I_RETURN_REVIEW"
                variant="secondary"
                disabled={disabled}
              >
                Return to reservation review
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

  if (model.screen === "shortlist")
    return (
      <div className="workflow-stack">
        <MeetingBrief
          model={model}
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
        <Card className="panel">
          <CardHeader>
            <CardTitle>Shortlist</CardTitle>
          </CardHeader>
          <CardContent>
            {(model.rooms ?? []).length === 0 ? (
              <p className="muted">No rooms shortlisted.</p>
            ) : (
              <div className="room-grid shortlist-grid">
                {(model.rooms ?? []).map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    model={model}
                    presentation={presentation}
                    onAction={onAction}
                    disabled={disabled}
                  />
                ))}
              </div>
            )}
            <div className="workflow-primary-actions">
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="I_RETURN_SEARCH"
                disabled={disabled}
              >
                Return to room search
              </ActionButton>
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="I_RETURN_REVIEW"
                variant="secondary"
                disabled={disabled}
              >
                Return to reservation review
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

  if (model.screen === "review" && model.review)
    return (
      <div className="workflow-stack">
        <MeetingBrief
          model={model}
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
        <Card className="panel review-card">
          <CardHeader>
            <span className="eyebrow">Review reservation</span>
            <CardTitle>{model.review.time}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="reservation-selection">
              <div>
                <span>Primary room</span>
                <strong>{model.review.primary}</strong>
              </div>
              <div>
                <span>Backup room</span>
                <strong>{model.review.backup ?? "None selected"}</strong>
              </div>
            </div>
            <p className="muted">{model.review.backupExplanation}</p>
            <div className="review-actions">
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="I_CHANGE_PRIMARY"
                disabled={disabled}
              >
                Change primary
              </ActionButton>
              {model.review.backup ? (
                <>
                  <ActionButton
                    presentation={presentation}
                    onAction={onAction}
                    id="I_CHANGE_BACKUP_MODE"
                    disabled={disabled}
                  >
                    Change backup
                  </ActionButton>
                  <ActionButton
                    presentation={presentation}
                    onAction={onAction}
                    id="I_REMOVE_BACKUP"
                    variant="ghost"
                    disabled={disabled}
                  >
                    Remove backup
                  </ActionButton>
                </>
              ) : (
                <ActionButton
                  presentation={presentation}
                  onAction={onAction}
                  id="I_ADD_BACKUP_MODE"
                  variant="outline"
                  disabled={disabled}
                >
                  Add backup room (optional)
                </ActionButton>
              )}
              <ActionButton
                presentation={presentation}
                onAction={onAction}
                id="I_CONFIRM_RESERVATION"
                variant="default"
                disabled={disabled}
              >
                Confirm reservation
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

  if (model.screen === "confirmed" && model.confirmation)
    return (
      <div className="workflow-stack">
        <Card className="panel success-card">
          <CardHeader>
            <CheckCircle2 aria-hidden="true" />
            <CardTitle>{model.confirmation.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{model.confirmation.time}</p>
            <div className="reservation-selection">
              <div>
                <span>Primary</span>
                <strong>{model.confirmation.primary}</strong>
              </div>
              <div>
                <span>Backup</span>
                <strong>{model.confirmation.backup ?? "None"}</strong>
              </div>
            </div>
            <ActionButton
              presentation={presentation}
              onAction={onAction}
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

  return (
    <Card className="panel">
      <p>This workflow has ended.</p>
    </Card>
  );
}
