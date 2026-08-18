"use client";

import { useMemo, useState } from "react";
import { PanelRightClose, PanelRightOpen, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { WorkflowRenderer } from "@/components/workflows/WorkflowRenderer";
import { TerminalActionBoundary } from "@/components/workflows/TerminalActionBoundary";
import { createObservation } from "@/workflows/core/observation";
import { getWorkflowModule } from "@/workflows/core/registry";
import type {
  JsonValue,
  ObservationRecord,
  RunContext,
  SemanticAction,
  WorkflowId,
  WorkflowState,
} from "@/workflows/core/types";
import {
  ROOM_ORDER_VARIANTS,
  type RoomOrderVariant,
} from "@/workflows/information-decision/state";

function initialCondition(
  workflowId: WorkflowId,
  roomOrderVariant: RoomOrderVariant,
): JsonValue {
  return workflowId === "information_decision" ? { roomOrderVariant } : {};
}

function createContext(
  workflowId: WorkflowId,
  conditionVariant: JsonValue,
  presentationOrdinal: number,
): RunContext {
  return {
    runId: `preview:${workflowId}`,
    workflowId,
    phase: "test",
    conditionVariant,
    presentationId: `preview:${workflowId}:p:${presentationOrdinal}`,
  };
}

export function WorkflowPreviewClient({
  workflowId,
}: {
  workflowId: WorkflowId;
}) {
  const workflowModule = useMemo(
    () => getWorkflowModule(workflowId),
    [workflowId],
  );
  const [roomOrderVariant, setRoomOrderVariant] =
    useState<RoomOrderVariant>("R1");
  const [sessionKey, setSessionKey] = useState(0);
  // showInspector persists across resets; it is independent researcher UI state.
  const [showInspector, setShowInspector] = useState(true);

  return (
    <PreviewSession
      key={`${workflowId}:${roomOrderVariant}:${sessionKey}`}
      workflowId={workflowId}
      roomOrderVariant={roomOrderVariant}
      workflowModule={workflowModule}
      showInspector={showInspector}
      onToggleInspector={() => setShowInspector((v) => !v)}
      onReset={() => setSessionKey((value) => value + 1)}
      onRoomOrderChange={setRoomOrderVariant}
    />
  );
}

function PreviewSession({
  workflowId,
  roomOrderVariant,
  workflowModule,
  showInspector,
  onToggleInspector,
  onReset,
  onRoomOrderChange,
}: {
  workflowId: WorkflowId;
  roomOrderVariant: RoomOrderVariant;
  workflowModule: ReturnType<typeof getWorkflowModule>;
  showInspector: boolean;
  onToggleInspector: () => void;
  onReset: () => void;
  onRoomOrderChange: (value: RoomOrderVariant) => void;
}) {
  const conditionVariant = initialCondition(workflowId, roomOrderVariant);
  const [presentationOrdinal, setPresentationOrdinal] = useState(1);
  const [state, setState] = useState<WorkflowState>(() =>
    workflowModule.createInitialState(
      createContext(workflowId, conditionVariant, 1),
    ),
  );
  const [trace, setTrace] = useState<ObservationRecord[]>([]);
  const [goalAchievedEver, setGoalAchievedEver] = useState(
    () => workflowModule.getResearchStatus(state).goalCurrent,
  );
  const context = createContext(
    workflowId,
    conditionVariant,
    presentationOrdinal,
  );
  const presentation = workflowModule.createPresentation(state, context);
  const atomicCodes = workflowModule.deriveAtomicCodes(trace);
  const measures = workflowModule.deriveMeasures(trace);

  function submit(
    input: Pick<
      SemanticAction,
      "id" | "target" | "before" | "after" | "payload"
    >,
  ) {
    const descriptor = presentation.actions.find(
      (candidate) =>
        candidate.id === input.id &&
        candidate.target === input.target &&
        candidate.existsInState &&
        candidate.exposed &&
        candidate.enabled,
    );
    if (!descriptor)
      throw new Error(`Preview action is unavailable: ${input.id}`);
    const action: SemanticAction = {
      id: input.id,
      family: descriptor.family,
      ...(input.target !== undefined ? { target: input.target } : {}),
      ...(input.before !== undefined ? { before: input.before } : {}),
      ...(input.after !== undefined ? { after: input.after } : {}),
      ...(input.payload !== undefined ? { payload: input.payload } : {}),
    };
    const beforeStatus = workflowModule.getResearchStatus(state);
    const result = workflowModule.transition({ state, action, context });
    const afterStatus = workflowModule.getResearchStatus(result.state);
    const observation = createObservation({
      runId: context.runId,
      workflowId,
      observationIndex: trace.length + 1,
      stateBefore: state,
      stateAfter: result.state,
      presentation,
      representationEvidenceId: `preview:${presentation.id}`,
      actorAction: action,
      systemEvents: result.systemEvents,
      beforeStatus,
      afterStatus,
      goalAchievedEverBefore: goalAchievedEver,
      endingStatus: result.endingStatus,
    });
    setTrace((current) => [...current, observation]);
    setGoalAchievedEver(observation.goalAchievedEverAfter);
    setState(result.state);
    setPresentationOrdinal((value) => value + 1);
  }

  return (
    <div
      className={`preview-layout${showInspector ? "" : " preview-layout--participant"}`}
    >
      <section className="preview-workflow-column">
        <div className="preview-toolbar">
          <div className="preview-toolbar-end">
            <Button variant="outline" onClick={onReset}>
              <RotateCcw aria-hidden="true" /> Reset preview
            </Button>
            {workflowId === "information_decision" && (
              <label className="workflow-control-field preview-variant">
                <span>Room order variant</span>
                <NativeSelect
                  value={roomOrderVariant}
                  onChange={(event) =>
                    onRoomOrderChange(
                      event.currentTarget.value as RoomOrderVariant,
                    )
                  }
                >
                  {ROOM_ORDER_VARIANTS.map((variant) => (
                    <NativeSelectOption key={variant} value={variant}>
                      {variant}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </label>
            )}
          </div>
          <Button
            variant="outline"
            onClick={onToggleInspector}
            aria-pressed={!showInspector}
            title={
              showInspector
                ? "Switch to participant view (hide debug panel)"
                : "Switch to researcher view (show debug panel)"
            }
          >
            {showInspector ? (
              <>
                <PanelRightClose aria-hidden="true" /> Participant view
              </>
            ) : (
              <>
                <PanelRightOpen aria-hidden="true" /> Show debug panel
              </>
            )}
          </Button>
        </div>
        <TerminalActionBoundary
          presentation={presentation}
          onConfirmedAction={submit}
        >
          {(handleAction) => (
            <WorkflowRenderer
              presentation={presentation}
              onAction={handleAction}
              disabled={false}
            />
          )}
        </TerminalActionBoundary>
      </section>
      {showInspector && (
        <aside
          className="preview-debug-column"
          aria-label="Researcher debug information"
        >
          <Card className="panel">
            <div className="status-line">
              <h2>Conformance status</h2>
              <strong>{workflowModule.metadata.implementationStatus}</strong>
            </div>
            <dl className="debug-list">
              <div>
                <dt>Workflow</dt>
                <dd>{workflowModule.metadata.id}</dd>
              </div>
              <div>
                <dt>Version</dt>
                <dd>{workflowModule.metadata.workflowVersion}</dd>
              </div>
              <div>
                <dt>State</dt>
                <dd>{state.stateId}</dd>
              </div>
              <div>
                <dt>Goal current</dt>
                <dd>
                  {String(workflowModule.getResearchStatus(state).goalCurrent)}
                </dd>
              </div>
              <div>
                <dt>Goal achieved ever</dt>
                <dd>{String(goalAchievedEver)}</dd>
              </div>
            </dl>
          </Card>
          <DebugBlock title="Condition variant" value={conditionVariant} />
          <DebugBlock
            title="Exposed information"
            value={presentation.exposedInformationIds}
          />
          <DebugBlock
            title="Available semantic actions"
            value={presentation.actions
              .filter(
                (action) =>
                  action.existsInState && action.exposed && action.enabled,
              )
              .map(({ id, target, family }) => ({
                id,
                target: target ?? null,
                family,
              }))}
          />
          <DebugBlock title="State parameters" value={state} />
          <DebugBlock title="Atomic codes" value={atomicCodes} />
          <DebugBlock title="Derived measures" value={measures} />
          <DebugBlock title="Canonical observations" value={trace} />
        </aside>
      )}
    </div>
  );
}

function DebugBlock({ title, value }: { title: string; value: unknown }) {
  return (
    <Card className="panel debug-block">
      <h2>{title}</h2>
      <pre>{JSON.stringify(value, null, 2)}</pre>
    </Card>
  );
}
