"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Circle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

export function PracticeTask() {
  const router = useRouter();

  const [cardOpen, setCardOpen] = useState(false);
  const [page, setPage] = useState<1 | 2>(1);

  const [value, setValue] = useState("");
  const [option, setOption] = useState("");

  const [abandonOpen, setAbandonOpen] = useState(false);
  const [cancelledOnce, setCancelledOnce] = useState(false);
  const [backUsed, setBackUsed] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const labelCorrect = value.trim().toUpperCase() === "RIVER";
  const scheduleCorrect = option === "Weekly";

  const firstPageComplete = cardOpen && labelCorrect && scheduleCorrect;

  const complete = firstPageComplete && backUsed && cancelledOnce;

  async function finishPractice() {
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/participant/practice", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          taskCardOpened: cardOpen,
          backUsed,
          cannotCompleteCancelled: cancelledOnce,
          completed: true,
        }),
      });

      const result = (await response.json()) as {
        next?: string;
        error?: string;
      };

      if (!response.ok || !result.next) {
        throw new Error(
          result.error ?? "Practice completion could not be saved.",
        );
      }

      router.push(result.next);
    } catch (problem) {
      setError(
        problem instanceof Error
          ? problem.message
          : "Practice completion could not be saved.",
      );

      setBusy(false);
    }
  }

  return (
    <main className="page narrow">
      <span className="eyebrow">Practice only · not measured</span>

      <h1>Practice using the study controls</h1>

      <p className="lead">
        Before the study begins, complete this short guided practice. Nothing
        you enter here is evaluated.
      </p>

      <Card>
        <CardContent className="space-y-6 pt-6">
          {/* Progress */}
          <div
            className="rounded-lg border bg-muted/30 p-4"
            aria-label="Practice progress"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <strong>{page === 1 ? "Part 1 of 2" : "Part 2 of 2"}</strong>
                <p className="mt-1 text-sm text-muted-foreground">
                  {page === 1
                    ? "Practice reading a task card and entering supplied values."
                    : "Practice the 'Back' and 'Cannot complete' controls."}
                </p>
              </div>

              <span className="text-sm text-muted-foreground">
                {complete ? "Complete" : "In progress"}
              </span>
            </div>
          </div>

          {page === 1 ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold">
                  Part 1: Enter information from the task card
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Complete steps 1–3 below. You can continue when all three show
                  “Done”.
                </p>
              </div>

              {/* Step 1 */}
              <PracticeStep
                number={1}
                title="Open the task card"
                description="Task cards contain the information you need to complete a study task."
                complete={cardOpen}
              >
                <Collapsible open={cardOpen} onOpenChange={setCardOpen}>
                  <CollapsibleTrigger asChild>
                    <Button variant="outline">
                      {cardOpen ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}

                      {cardOpen
                        ? "Hide practice task card"
                        : "Open practice task card"}
                    </Button>
                  </CollapsibleTrigger>

                  <CollapsibleContent className="mt-3 rounded-lg border bg-muted/40 p-4">
                    <p className="font-medium">
                      Use these values in the fields below:
                    </p>

                    <dl className="mt-3 grid gap-2 text-sm">
                      <div className="flex gap-2">
                        <dt className="font-medium">Practice label:</dt>
                        <dd>RIVER</dd>
                      </div>

                      <div className="flex gap-2">
                        <dt className="font-medium">Schedule:</dt>
                        <dd>Weekly</dd>
                      </div>
                    </dl>
                  </CollapsibleContent>
                </Collapsible>
              </PracticeStep>

              {/* Step 2 */}
              <PracticeStep
                number={2}
                title="Enter the practice label"
                description="Copy the “Practice label” shown in the task card."
                complete={labelCorrect}
              >
                <div className="field">
                  <Label htmlFor="practice-reference">Practice label</Label>

                  <Input
                    id="practice-reference"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    placeholder="Enter the label from the task card"
                    autoComplete="off"
                    aria-describedby="practice-reference-feedback"
                  />

                  <div
                    id="practice-reference-feedback"
                    className="mt-2 text-sm"
                    aria-live="polite"
                  >
                    {value && !labelCorrect ? (
                      <span className="text-muted-foreground">
                        That does not match the task card. Check the practice
                        label and try again.
                      </span>
                    ) : labelCorrect ? (
                      <span className="flex items-center gap-1 font-medium">
                        <Check size={15} />
                        Correct
                      </span>
                    ) : (
                      <span className="text-muted-foreground">
                        Hint: the value is shown in the open task card.
                      </span>
                    )}
                  </div>
                </div>
              </PracticeStep>

              {/* Step 3 */}
              <PracticeStep
                number={3}
                title="Select the schedule"
                description="Choose the “Schedule” shown in the task card."
                complete={scheduleCorrect}
              >
                <div className="field">
                  <Label htmlFor="practice-option">Schedule</Label>

                  <NativeSelect
                    id="practice-option"
                    className="w-full"
                    value={option}
                    onChange={(event) => setOption(event.target.value)}
                    aria-describedby="practice-option-feedback"
                  >
                    <NativeSelectOption value="">
                      Choose a schedule
                    </NativeSelectOption>
                    <NativeSelectOption value="Weekly">
                      Weekly
                    </NativeSelectOption>
                    <NativeSelectOption value="Monthly">
                      Monthly
                    </NativeSelectOption>
                  </NativeSelect>

                  <div
                    id="practice-option-feedback"
                    className="mt-2 text-sm"
                    aria-live="polite"
                  >
                    {option && !scheduleCorrect ? (
                      <span className="text-muted-foreground">
                        That does not match the task card. Check the schedule
                        and try again.
                      </span>
                    ) : scheduleCorrect ? (
                      <span className="flex items-center gap-1 font-medium">
                        <Check size={15} />
                        Correct
                      </span>
                    ) : null}
                  </div>
                </div>
              </PracticeStep>

              <div className="border-t pt-5">
                {!firstPageComplete && (
                  <p className="mb-3 text-sm text-muted-foreground">
                    Complete steps 1–3 to continue.
                  </p>
                )}

                <Button
                  disabled={!firstPageComplete}
                  onClick={() => setPage(2)}
                >
                  Continue to part 2
                  <ArrowRight size={16} />
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold">
                  Part 2: Practice navigation controls
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Complete steps 4 and 5. These controls may appear during the
                  real study.
                </p>
              </div>

              {/* Step 4 */}
              <PracticeStep
                number={4}
                title="Practice using Back"
                description={
                  backUsed
                    ? "You used Back successfully and returned to this page."
                    : "Select Back below. On the previous page, select “Continue to part 2” to return here."
                }
                complete={backUsed}
              >
                {!backUsed ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setBackUsed(true);
                      setPage(1);
                    }}
                  >
                    <ArrowLeft size={16} />
                    Back
                  </Button>
                ) : (
                  <div className="rounded-md border bg-muted/30 p-3 text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <Check size={16} />
                      Back control practiced successfully
                    </span>
                  </div>
                )}
              </PracticeStep>

              {/* Step 5 */}
              <PracticeStep
                number={5}
                title="Practice the 'Cannot complete' control"
                description="In the study, use this control only when you genuinely cannot finish a task. For practice, open it and then cancel without leaving."
                complete={cancelledOnce}
              >
                <Button
                  variant="destructive"
                  onClick={() => setAbandonOpen(true)}
                >
                  Cannot complete
                </Button>

                {!cancelledOnce && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    A confirmation window will open. Choose
                    <strong> Cancel and continue practice</strong>.
                  </p>
                )}

                {cancelledOnce && (
                  <p className="mt-2 flex items-center gap-1 text-sm font-medium">
                    <Check size={15} />
                    “Cannot complete” control practiced successfully
                  </p>
                )}
              </PracticeStep>

              <div className="border-t pt-5">
                {complete ? (
                  <div
                    className="mb-4 rounded-lg border bg-muted/30 p-4"
                    role="status"
                  >
                    <p className="flex items-center gap-2 font-medium">
                      <Check size={17} />
                      Practice complete
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      You have practiced all of the controls required for the
                      study. Select Finish practice to continue.
                    </p>
                  </div>
                ) : (
                  <p className="mb-3 text-sm text-muted-foreground">
                    {!backUsed
                      ? "Use 'Back' once before finishing practice."
                      : "Open 'Cannot complete' and cancel it before finishing practice."}
                  </p>
                )}

                {error && (
                  <p className="fail mb-3" role="alert">
                    {error}
                  </p>
                )}

                <Button
                  disabled={!complete || busy}
                  onClick={() => void finishPractice()}
                >
                  {busy ? "Saving…" : "Finish practice"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={abandonOpen} onOpenChange={setAbandonOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cannot complete this task?</DialogTitle>

            <DialogDescription>
              During the real study, choosing Cannot complete will end the
              current task. For this practice, do not end the task. Choose
              “Cancel and continue practice” below.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setAbandonOpen(false);
                setCancelledOnce(true);
              }}
            >
              Cancel and continue practice
            </Button>

            <Button variant="destructive" disabled>
              Cannot complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function PracticeStep({
  number,
  title,
  description,
  complete,
  children,
}: {
  number: number;
  title: string;
  description: string;
  complete: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border p-4">
      <div className="flex items-start gap-3">
        <div
          className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border"
          aria-hidden="true"
        >
          {complete ? <Check size={15} /> : number}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium">{title}</h3>

            {complete ? (
              <span className="text-xs font-medium">Done</span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Circle size={8} />
                To do
              </span>
            )}
          </div>

          <p className="mt-1 text-sm text-muted-foreground">{description}</p>

          <div className="mt-4">{children}</div>
        </div>
      </div>
    </section>
  );
}
