"use client";

import { useEffect, useRef } from "react";
import { Compass } from "lucide-react";
import type { Presentation } from "@/workflows/core/types";
import type { SendAction, TourModel } from "../types";
import { ActionButton } from "./ActionButton";

export function CourseTourDialog({
  presentation,
  onAction,
  disabled,
  tour,
}: {
  presentation: Presentation;
  onAction: SendAction;
  disabled: boolean;
  tour: TourModel;
}) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
  }, [tour.step]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 sm:p-6 animate-in fade-in duration-200">
      <section
        ref={dialogRef}
        className="w-full max-w-lg bg-white border border-slate-200 shadow-2xl rounded-2xl p-8 relative overflow-hidden focus:outline-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-tour-title"
        aria-describedby="course-tour-description"
        tabIndex={-1}
      >
        <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
          <div 
            className="h-full bg-indigo-500 transition-all duration-500 ease-out" 
            style={{ width: `${(tour.step / tour.total) * 100}%` }}
          />
        </div>
        
        <div className="flex items-center justify-between mb-6 mt-2">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-full">
            <Compass className="w-4 h-4" />
            Quick Tour
          </span>
          <span className="text-sm font-semibold text-slate-400">
            Step {tour.step} of {tour.total}
          </span>
        </div>

        <h2 id="course-tour-title" className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">
          {tour.title}
        </h2>
        {tour.step === 1 && (
          <p className="text-indigo-600 font-semibold mb-4 text-lg">
            We're going to explain the controls of the practice boards.
          </p>
        )}
        <p id="course-tour-description" className="text-slate-600 leading-relaxed mb-8 text-[17px]">
          {tour.body}
        </p>

        <div className="flex items-center justify-between pt-6 border-t border-slate-100 mt-2">
          <div className="flex gap-3">
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_TOUR_PREVIOUS"
              variant="outline"
              disabled={disabled}
              className="font-semibold px-6 h-11"
            >
              Previous
            </ActionButton>
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_TOUR_NEXT"
              variant="default"
              disabled={disabled}
              className="font-semibold px-8 h-11 bg-indigo-600 hover:bg-indigo-700 shadow-sm"
            >
              Next
            </ActionButton>
            <ActionButton
              presentation={presentation}
              onAction={onAction}
              id="C_TOUR_FINISH"
              variant="default"
              disabled={disabled}
              className="font-semibold px-8 h-11 bg-indigo-600 hover:bg-indigo-700 shadow-sm"
            >
              Finish tour
            </ActionButton>
          </div>
          <ActionButton
            presentation={presentation}
            onAction={onAction}
            id="C_TOUR_EXIT"
            variant="ghost"
            disabled={disabled}
            className="text-slate-400 hover:text-slate-600 font-semibold"
          >
            Exit tour
          </ActionButton>
        </div>
      </section>
    </div>
  );
}
