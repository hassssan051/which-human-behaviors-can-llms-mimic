"use client";

import type { Presentation } from "@/workflows/core/types";
import { BriefScreen } from "./troubleshooting-recovery/screens/BriefScreen";
import { FailureScreen } from "./troubleshooting-recovery/screens/FailureScreen";
import { MyFilesScreen } from "./troubleshooting-recovery/screens/MyFilesScreen";
import { DocumentWorkspaceScreen } from "./troubleshooting-recovery/screens/DocumentWorkspaceScreen";
import { ExportCreatedScreen } from "./troubleshooting-recovery/screens/ExportCreatedScreen";
import { HelpScreen } from "./troubleshooting-recovery/screens/HelpScreen";
import { SuccessScreen } from "./troubleshooting-recovery/screens/SuccessScreen";
import { SharedHandoutsScreen } from "./troubleshooting-recovery/screens/SharedHandoutsScreen";
import { WorkflowEndedScreen } from "./troubleshooting-recovery/screens/WorkflowEndedScreen";
import type {
  SendAction,
  TroubleshootingModel,
} from "./troubleshooting-recovery/types";

export function TroubleshootingRecoveryRenderer({
  presentation,
  onAction,
  disabled,
}: {
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
}) {
  const model = presentation.viewModel as unknown as TroubleshootingModel;

  const props = { presentation, onAction, disabled, model };

  switch (model.screen) {
    case "brief":
      return <BriefScreen {...props} />;
    case "failure":
      return <FailureScreen {...props} />;
    case "my_files":
      return <MyFilesScreen {...props} />;
    case "document":
    case "file_menu":
    case "details":
    case "rename":
    case "export":
      return <DocumentWorkspaceScreen {...props} />;
    case "export_created":
      return <ExportCreatedScreen {...props} />;
    case "help":
      return <HelpScreen {...props} />;
    case "success":
      return <SuccessScreen {...props} />;
    case "shared_handouts":
      return <SharedHandoutsScreen {...props} />;
    default:
      return <WorkflowEndedScreen />;
  }
}
