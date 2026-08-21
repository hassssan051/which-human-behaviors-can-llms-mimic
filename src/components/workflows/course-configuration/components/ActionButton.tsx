"use client";

import { Button } from "@/components/ui/button";
import type { Presentation } from "@/workflows/core/types";
import { descriptor } from "../action-utils";
import type { SendAction } from "../types";

export function ActionButton({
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
  renderWhenUnavailable = false,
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
  ariaExpanded?: boolean;
  ariaControls?: string;
  renderWhenUnavailable?: boolean;
}) {
  const action = descriptor(presentation, id, target);
  if (!action && !renderWhenUnavailable) return null;
  return (
    <Button
      type="button"
      className={className}
      variant={variant}
      disabled={disabled || !action?.enabled}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      onClick={
        action
          ? () => onAction({ id, ...(target ? { target } : {}) })
          : undefined
      }
    >
      {children}
    </Button>
  );
}
