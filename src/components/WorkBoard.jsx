import { memo } from "react";
import { Inbox, SearchX } from "lucide-react";
import { formatDueBadge, formatShortDate } from "../lib/format";
import { STATUS_META, STATUS_ORDER, isBlocked, isDueToday, isOverdue } from "../lib/triage";
import OwnerList from "./OwnerList";

const BOARD_COLUMN_LIMIT = 15;

function WorkBoard({
  items,
  mode,
  expandedLimits,
  hasFilters,
  today,
  peopleMap,
  onShowMore,
  onSelectItem,
  onResetFilters,
  onLoadNormal,
}) {
  if (mode === "empty") {
    return (
      <div className="empty-state">
        <span className="empty-icon">
          <Inbox size={26} />
        </span>
        <h2>No jobs in the workspace</h2>
        <p>Nothing is scheduled right now. Load the normal dataset to view all 50 studio jobs.</p>
        <button type="button" className="primary-btn" onClick={onLoadNormal}>
          Load normal data
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">
          <SearchX size={26} />
        </span>
        <h2>No matching jobs</h2>
        <p>No work items match the filters or search query you currently have selected.</p>
        {hasFilters && (
          <button type="button" className="primary-btn" onClick={onResetFilters}>
            Clear all filters
          </button>
        )}
      </div>
    );
  }

  return (
    <section className="board-grid" aria-label="Workflow board">
      {STATUS_ORDER.map((status) => {
        const colItems = items.filter((item) => item.status === status);
        const colKey = `board-${status}`;
        const limit = expandedLimits.get(colKey) || BOARD_COLUMN_LIMIT;
        const visible = colItems.slice(0, limit);
        const hidden = colItems.length - visible.length;

        return (
          <div key={status} className="board-col" data-status={status}>
            <div className="board-col-head">
              <span className="board-col-heading">
                <span className={`board-dot seg-${status === "client_review" ? "client" : status === "in_progress" ? "progress" : status}`} aria-hidden="true" />
                <span className="board-col-title">{STATUS_META[status].label}</span>
              </span>
              <span className="group-count">{colItems.length}</span>
            </div>

            <div className="board-col-body">
              {visible.length === 0 ? (
                <div className="board-empty">No items</div>
              ) : (
                visible.map((item) => {
                  const done = item.status === "done";
                  const overdue = isOverdue(item, today);
                  const critical = overdue && isBlocked(item);
                  const dueToday = isDueToday(item, today);
                  const dueBadge = formatDueBadge(item.due, today, item.status);
                  const dueClass = overdue ? "is-overdue" : dueToday ? "is-today" : "";

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`board-card ${done ? "is-done" : ""} ${overdue ? "is-overdue" : ""}`}
                      onClick={() => onSelectItem(item.id)}
                    >
                      <div className="board-card-top">
                        <span className="row-id">{item.id}</span>
                        {!done && (item.priority === "urgent" || item.priority === "high") && (
                          <span className={`priority-label ${item.priority}`}>{item.priority}</span>
                        )}
                      </div>

                      <div className="board-card-title">
                        {critical && <span className="critical-dot" aria-hidden="true" />}
                        <span>{item.title}</span>
                      </div>

                      <div className="board-card-client">
                        {item.client} · {item.type}
                      </div>

                      <div className={`board-card-due ${dueClass}`}>
                        <span className="due-date">{formatShortDate(item.due)}</span>
                        {dueBadge && <span className="due-badge">{dueBadge}</span>}
                      </div>

                      <div className="board-card-foot">
                        <OwnerList owners={item.owners} peopleMap={peopleMap} compact />
                      </div>
                    </button>
                  );
                })
              )}

              {hidden > 0 && (
                <button
                  type="button"
                  className="show-more-btn board-more"
                  onClick={() => onShowMore(colKey)}
                >
                  Show {hidden} more
                </button>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default memo(WorkBoard);
