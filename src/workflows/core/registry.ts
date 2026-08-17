import { courseConfigurationModule } from "../course-configuration/module";
import { informationDecisionModule } from "../information-decision/module";
import { troubleshootingRecoveryModule } from "../troubleshooting-recovery/module";
import { WORKFLOW_IDS, type WorkflowId, type WorkflowModule } from "./types";

const entries: Array<[WorkflowId, WorkflowModule]> = [
  ["course_configuration", courseConfigurationModule],
  ["information_decision", informationDecisionModule],
  ["troubleshooting_recovery", troubleshootingRecoveryModule],
];

export const workflowRegistry = new Map<WorkflowId, WorkflowModule>(entries);

export function isWorkflowId(value: string): value is WorkflowId {
  return (WORKFLOW_IDS as readonly string[]).includes(value);
}

export function getWorkflowModule(value: string): WorkflowModule {
  if (!isWorkflowId(value)) throw new Error(`Unknown workflow ID: ${value}`);
  const workflowModule = workflowRegistry.get(value);
  if (!workflowModule) throw new Error(`Workflow is not registered: ${value}`);
  return workflowModule;
}

export function allWorkflowsConformanceReady(versions: Partial<Record<WorkflowId, string>>): boolean {
  return WORKFLOW_IDS.every((id) => {
    const workflowModule = workflowRegistry.get(id);
    return workflowModule?.metadata.implementationStatus === "conformance_ready" && versions[id] === workflowModule.metadata.workflowVersion;
  });
}
