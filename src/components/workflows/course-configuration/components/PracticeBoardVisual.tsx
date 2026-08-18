"use client";

import type { BoardModel } from "../types";

export function PracticeBoardVisual({
  model,
  cardSize,
}: {
  model: BoardModel;
  cardSize: string;
}) {
  const isBoard = model.view === "Board";
  return (
    <section
      className={`practice-board-visual ${isBoard ? "board-view" : "list-view"}`}
      aria-label={`Practice Board, ${model.view} view`}
    >
      <div className="board-visual-heading">
        <div>
          <span className="eyebrow">Practice Board</span>
          <h2>Project board</h2>
        </div>
        <span className="pill">
          {model.view} · grouped by {model.groupBy}
        </span>
      </div>
      <div className={`board-groups card-size-${cardSize.toLowerCase()}`}>
        {model.groups.map((group) => (
          <section
            className="board-group"
            key={group.key}
            aria-label={group.key}
          >
            <h3>
              {group.key}{" "}
              <span
                className="board-count"
                aria-label={`${group.cards.length} cards`}
              >
                {group.cards.length}
              </span>
            </h3>
            <div className="board-cards">
              {group.cards.map((card) => (
                <article
                  className={`board-card ${card.completed ? "completed" : ""}`}
                  key={card.id}
                >
                  <div className="board-card-title text-slate-900 font-bold mb-3">{card.title}</div>
                  <div className="board-card-meta flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-slate-700 leading-tight">
                    <span className="flex items-center gap-1.5">
                      <span className="board-meta-label font-bold text-slate-500 uppercase tracking-wider text-[10px]">Status</span>
                      <span className="font-medium bg-slate-100/80 px-1.5 py-0.5 rounded text-slate-800">{card.status}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="board-meta-label font-bold text-slate-500 uppercase tracking-wider text-[10px]">Assignee</span>
                      <span className="font-medium bg-indigo-50/80 text-indigo-700 px-1.5 py-0.5 rounded">{card.assignee}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="board-meta-label font-bold text-slate-500 uppercase tracking-wider text-[10px]">Priority</span>
                      <span className="font-medium bg-slate-100/80 px-1.5 py-0.5 rounded text-slate-800">{card.priority}</span>
                    </span>
                  </div>
                  {(card.due || card.label) && (
                    <div className="board-card-extra mt-3 pt-3 flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-slate-700 border-t border-slate-100">
                      {card.due && (
                        <span className="flex items-center gap-1.5">
                          <span className="board-meta-label font-bold text-slate-500 uppercase tracking-wider text-[10px]">Due</span>
                          <span className="font-medium text-amber-700 bg-amber-50/80 px-1.5 py-0.5 rounded">{card.due}</span>
                        </span>
                      )}
                      {card.label && (
                        <span className="flex items-center gap-1.5">
                          <span className="board-meta-label font-bold text-slate-500 uppercase tracking-wider text-[10px]">Label</span>
                          <span className="font-medium bg-emerald-50/80 text-emerald-700 px-1.5 py-0.5 rounded">{card.label}</span>
                        </span>
                      )}
                    </div>
                  )}
                </article>
              ))}
              {group.cards.length === 0 && (
                <p className="muted board-empty">No cards in this group.</p>
              )}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
