"use client";

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import type { Presentation } from "@/workflows/core/types";
import { descriptor } from "../action-utils";
import type { SendAction } from "../types";

export function SettingSelect({
  presentation,
  onAction,
  id,
  target,
  label,
  value,
  options,
  disabled,
  renderWhenUnavailable = false,
}: {
  presentation: Presentation;
  onAction: SendAction;
  id: string;
  target: string;
  label: string;
  value: string;
  options: readonly string[];
  disabled: boolean;
  renderWhenUnavailable?: boolean;
}) {
  const action = descriptor(presentation, id, target);
  if (!action && !renderWhenUnavailable) return null;
  return (
    <label className="workflow-control-field">
      <span>{label}</span>
      <NativeSelect
        aria-label={label}
        value={value}
        disabled={disabled || !action?.enabled}
        onChange={(event) => {
          const next = event.currentTarget.value;
          if (next !== value) onAction({ id, target, before: value, after: next });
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
}
