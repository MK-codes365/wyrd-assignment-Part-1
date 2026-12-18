import { memo } from "react";
import { ChevronDown, ChevronRight, Inbox, SearchX } from "lucide-react";
import { formatDueBadge, formatShortDate } from "../lib/format";
import { isBlocked, isDueToday, isOverdue } from "../lib/triage";
import StatusBadge from "./StatusBadge";
import OwnerList from "./OwnerList";

const DEFAULT_GROUP_LIMIT = 25;

function WorkList({
  groups,
  mode,
  filters,
  collapsedOverrides,
  expandedLimits,
  hasFilters,
  today,
  peopleMap,
  onToggleGroup,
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
        <p>
          Nothing is scheduled or active right now. Switch back to the normal dataset to view all
          50 studio jobs.
        </p>
        <button type="button" className="primary-btn" onClick={onLoadNormal}>
          Load normal data
        </button>
      </div>
    );
  }

  if (groups.length === 0) {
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

  const autoExpandAll = filters.status === "done" || filters.search.trim() !== "";

  return (
    <section className="work-list" aria-live="polite">
      {groups.map((group) => {
        const isCollapsed = collapsedOverrides.has(group.id)
          ? collapsedOverrides.get(group.id)
          : autoExpandAll
            ? false
            : group.defaultCollapsed;

        const limit = expandedLimits.get(group.id) || DEFAULT_GROUP_LIMIT;
        const visibleItems = group.items.slice(0, limit);
        const hiddenCount = group.items.length - visibleItems.length;

        return (
          <section
            key={group.id}
            className={`work-group ${isCollapsed ? "is-collapsed" : ""}`}
            data-tone={group.tone}
          >
            <button
              type="button"
              className="group-header"
              aria-expanded={!isCollapsed}
              onClick={() => onToggleGroup(group.id, !isCollapsed)}
            >
              <div className="group-title-wrap">
                <span className="group-title">{group.title}</span>
                {group.hint && <span className="group-hint">{group.hint}</span>}
              </div>
              <div className="group-right">
                <span className="group-count">{group.items.length}</span>
                <span className="group-chevron">
                  {isCollapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
                  <span>{isCollapsed ? "Show" : "Hide"}</span>
                </span>
              </div>
            </button>

            {!isCollapsed && (
              <div className="group-body">
                <div className="col-head" aria-hidden="true">
                  <span>Status</span>
                  <span>Job</span>
                  <span>Client</span>
                  <span>Priority</span>
                  <span>Owners</span>
                  <span className="col-right">Due</span>
                  <span className="col-arrow" />
                </div>

                {visibleItems.map((item) => {
                  const done = item.status === "done";
                  const overdue = isOverdue(item, today);
                  const critical = overdue && isBlocked(item);
                  const dueToday = isDueToday(item, today);
                  const dueBadge = formatDueBadge(item.due, today, item.status);
                  const dueClass = overdue ? "is-overdue" : dueToday ? "is-today" : "";
                  const showInlinePriority =
                    !done && (item.priority === "urgent" || item.priority === "high");

                  const meta = [item.id];
                  if (item.brand && item.brand !== item.client) meta.push(item.brand);
                  meta.push(item.type);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`work-row ${done ? "is-done" : ""}`}
                      onClick={() => onSelectItem(item.id)}
                    >
                      <div className="row-status-col">
                        <StatusBadge status={item.status} />
                        {showInlinePriority && (
                          <span className={`priority-label priority-inline ${item.priority}`}>
                            {item.priority}
                          </span>
                        )}
                      </div>

                      <div className="row-title-col">
                        <div className="row-title">
                          {critical && (
                            <span
                              className="critical-dot"
                              title="Blocked and overdue"
                              aria-hidden="true"
                            />
                          )}
                          <span>{item.title}</span>
                        </div>
                        <div className="row-sub">
                          <span className="row-id">{meta[0]}</span> · {meta.slice(1).join(" · ")}
                        </div>
                      </div>

                      <div className="row-client-col row-client">{item.client}</div>

                      <div className="row-priority-col">
                        <span className={`priority-label ${item.priority}`}>{item.priority}</span>
                      </div>

                      <div className="row-owners-col">
                        <OwnerList owners={item.owners} peopleMap={peopleMap} />
                      </div>

                      <div className={`row-due-col due-cell ${dueClass}`}>
                        <span className="due-date">{formatShortDate(item.due)}</span>
                        {dueBadge && <span className="due-badge">{dueBadge}</span>}
                      </div>

                      <ChevronRight size={15} className="row-arrow" aria-hidden="true" />
                    </button>
                  );
                })}

                {hiddenCount > 0 && (
                  <div className="group-more">
                    <button
                      type="button"
                      className="show-more-btn"
                      onClick={() => onShowMore(group.id)}
                    >
                      Show remaining {hiddenCount} jobs
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </section>
  );
}

export default memo(WorkList);
