import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TerminalActionBoundary } from "./TerminalActionBoundary";
import type { Presentation } from "@/workflows/core/types";

describe("TerminalActionBoundary", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const mockPresentation = {
    id: "test-pres",
    workflowId: "course_configuration",
    stateId: "C-S1",
    exposedInformationIds: [],
    viewModel: {},
    actions: [
      { id: "ORDINARY_ACTION", family: "navigate", existsInState: true, exposed: true, enabled: true, label: "Ordinary" },
      { id: "FINISH_ACTION", family: "finish", existsInState: true, exposed: true, enabled: true, label: "Finish" },
      { id: "ABANDON_ACTION", family: "abandon", existsInState: true, exposed: true, enabled: true, label: "Abandon" },
      { id: "HIDDEN_FINISH", family: "finish", existsInState: false, exposed: true, enabled: true, label: "Hidden" },
    ],
  } as unknown as Presentation;

  it("passes ordinary actions immediately without dialogs", async () => {
    const onConfirmedAction = vi.fn();
    const user = userEvent.setup();

    render(
      <TerminalActionBoundary presentation={mockPresentation} onConfirmedAction={onConfirmedAction}>
        {(handleAction) => (
          <button onClick={() => handleAction({ id: "ORDINARY_ACTION" })}>Ordinary</button>
        )}
      </TerminalActionBoundary>
    );

    await user.click(screen.getByRole("button", { name: "Ordinary" }));
    expect(onConfirmedAction).toHaveBeenCalledTimes(1);
    expect(onConfirmedAction).toHaveBeenCalledWith({ id: "ORDINARY_ACTION" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("intercepts finish action, opens dialog, and confirms", async () => {
    const onConfirmedAction = vi.fn();
    const user = userEvent.setup();

    render(
      <TerminalActionBoundary presentation={mockPresentation} onConfirmedAction={onConfirmedAction}>
        {(handleAction) => (
          <button onClick={() => handleAction({ id: "FINISH_ACTION" })}>Finish</button>
        )}
      </TerminalActionBoundary>
    );

    await user.click(screen.getByRole("button", { name: "Finish" }));
    
    // Dialog should open, submit not called yet
    expect(onConfirmedAction).not.toHaveBeenCalled();
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeTruthy();
    expect(screen.getByText("Finish this workflow?")).toBeTruthy();

    // Confirm the action
    await user.click(screen.getByRole("button", { name: "Finish workflow" }));
    
    expect(onConfirmedAction).toHaveBeenCalledTimes(1);
    expect(onConfirmedAction).toHaveBeenCalledWith({ id: "FINISH_ACTION" });
  });

  it("intercepts abandon action, opens dialog, and cancels", async () => {
    const onConfirmedAction = vi.fn();
    const user = userEvent.setup();

    render(
      <TerminalActionBoundary presentation={mockPresentation} onConfirmedAction={onConfirmedAction}>
        {(handleAction) => (
          <button onClick={() => handleAction({ id: "ABANDON_ACTION" })}>Abandon</button>
        )}
      </TerminalActionBoundary>
    );

    await user.click(screen.getByRole("button", { name: "Abandon" }));
    
    expect(onConfirmedAction).not.toHaveBeenCalled();
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeTruthy();
    expect(screen.getByText("Cannot complete this workflow?")).toBeTruthy();

    // Cancel the action
    await user.click(screen.getByRole("button", { name: "Continue working" }));
    
    // Nothing should be submitted, dialog closes
    expect(onConfirmedAction).not.toHaveBeenCalled();
  });

  it("does not intercept actions that are not existsInState/exposed/enabled", async () => {
    const onConfirmedAction = vi.fn();
    const user = userEvent.setup();

    render(
      <TerminalActionBoundary presentation={mockPresentation} onConfirmedAction={onConfirmedAction}>
        {(handleAction) => (
          <button onClick={() => handleAction({ id: "HIDDEN_FINISH" })}>Hidden</button>
        )}
      </TerminalActionBoundary>
    );

    await user.click(screen.getByRole("button", { name: "Hidden" }));
    
    // It shouldn't be matched by the find() since existsInState is false,
    // so it falls through to normal submit.
    expect(onConfirmedAction).toHaveBeenCalledTimes(1);
    expect(onConfirmedAction).toHaveBeenCalledWith({ id: "HIDDEN_FINISH" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
