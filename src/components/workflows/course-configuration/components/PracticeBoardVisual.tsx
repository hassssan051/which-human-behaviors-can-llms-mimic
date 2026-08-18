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
                  <div className="board-card-title">{card.title}</div>
                  <div className="board-card-meta">
                    <span>
                      <span className="board-meta-label">Status</span>
                      {card.status}
                    </span>
                    <span>
                      <span className="board-meta-label">Assignee</span>
                      {card.assignee}
                    </span>
                    <span>
                      <span className="board-meta-label">Priority</span>
                      {card.priority}
                    </span>
                  </div>
                  {(card.due || card.label) && (
                    <div className="board-card-extra">
                      {card.due && (
                        <span>
                          <span className="board-meta-label">Due</span>
                          {card.due}
                        </span>
                      )}
                      {card.label && (
                        <span>
                          <span className="board-meta-label">Label</span>
                          {card.label}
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
