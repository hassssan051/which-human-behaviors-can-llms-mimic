"use client";

import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import type { Presentation } from "@/workflows/core/types";
import type {
  InformationModel,
  SendAction,
} from "./information-decision/types";
import { BriefScreen } from "./information-decision/screens/BriefScreen";
import { FinderScreen } from "./information-decision/screens/FinderScreen";
import { DetailsScreen } from "./information-decision/screens/DetailsScreen";
import { ShortlistDrawer } from "./information-decision/components/ShortlistDrawer";
import { ReviewScreen } from "./information-decision/screens/ReviewScreen";
import { ConfirmedScreen } from "./information-decision/screens/ConfirmedScreen";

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

  let screen: ReactNode;
  switch (model.screen) {
    case "brief":
      screen = (
        <BriefScreen
          model={model}
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
      );
      break;

    case "finder":
      screen = (
        <FinderScreen
          model={model}
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
      );
      break;

    case "details":
      screen = model.detail ? (
        <DetailsScreen
          model={model}
          detail={model.detail}
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
      ) : (
        <WorkflowEndedScreen />
      );
      break;

    case "review":
      screen = model.review ? (
        <ReviewScreen
          model={model}
          review={model.review}
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
      ) : (
        <WorkflowEndedScreen />
      );
      break;

    case "confirmed":
      screen = model.confirmation ? (
        <ConfirmedScreen
          model={model}
          confirmation={model.confirmation}
          presentation={presentation}
          onAction={onAction}
          disabled={disabled}
        />
      ) : (
        <WorkflowEndedScreen />
      );
      break;

    default:
      screen = <WorkflowEndedScreen />;
  }
  return (
    <>
      {screen}
      <ShortlistDrawer
        model={model}
        presentation={presentation}
        onAction={onAction}
        disabled={disabled}
      />
    </>
  );
}

function WorkflowEndedScreen() {
  return (
    <Card className="panel">
      <p>This workflow has ended.</p>
    </Card>
  );
}
