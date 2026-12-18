import { RotateCcw, Search, X } from "lucide-react";
import { STATUS_META, hasActiveFilters } from "../lib/triage";

const FOCUS_LABELS = {
  late: "Late",
  blocked: "Blocked",
  today: "Due today",
  client: "Waiting on client",
};

export default function FilterBar({
  filters,
  clients,
  people,
  peopleMap,
  groupBy,
  sortBy,
  viewMode,
  mode,
  totalCount,
  filteredCount,
  searchRef,
  onFilterChange,
  onGroupChange,
  onSortChange,
  onReset,
}) {
  const active = hasActiveFilters(filters);
  const chips = [];

  if (filters.stage !== "all") {
    chips.push({ key: "stage", label: `Stage: ${filters.stage}`, clear: { stage: "all" } });
  }
  if (filters.client !== "all") {
    chips.push({ key: "client", label: `Client: ${filters.client}`, clear: { client: "all" } });
  }
  if (filters.status !== "all") {
    const label =
      filters.status === "overdue" ? "Overdue only" : STATUS_META[filters.status]?.label || filters.status;
    chips.push({ key: "status", label: `Status: ${label}`, clear: { status: "all" } });
  }
  if (filters.priority !== "all") {
    chips.push({ key: "priority", label: `Priority: ${filters.priority}`, clear: { priority: "all" } });
  }
  if (filters.owner !== "all") {
    const name = peopleMap.get(filters.owner)?.name || filters.owner;
    chips.push({ key: "owner", label: `Owner: ${name}`, clear: { owner: "all" } });
  }
  if (filters.focus) {
    chips.push({ key: "focus", label: `Focus: ${FOCUS_LABELS[filters.focus]}`, clear: { focus: "" } });
  }
  if (filters.search.trim()) {
    chips.push({ key: "search", label: `Search: "${filters.search.trim()}"`, clear: { search: "" } });
  }

  return (
    <div className="toolbar-sticky">
      <section className="toolbar" aria-label="Filters and view options">
      <div className="toolbar-search">
        <Search size={16} className="search-icon" aria-hidden="true" />
        <label className="sr-only" htmlFor="search-input">
          Search jobs
        </label>
        <input
          ref={searchRef}
          id="search-input"
          type="search"
          placeholder="Search title, ID, client, brand, or owner..."
          autoComplete="off"
          value={filters.search}
          onChange={(e) => onFilterChange({ search: e.target.value })}
        />
        {filters.search ? (
          <button
            type="button"
            className="search-clear"
            aria-label="Clear search"
            onClick={() => onFilterChange({ search: "" })}
          >
            <X size={14} />
          </button>
        ) : (
          <kbd className="search-kbd" aria-hidden="true">
            /
          </kbd>
        )}
      </div>

      <div className={`toolbar-selects ${viewMode === "board" ? "is-board" : ""}`}>
        <label className="field">
          <span>Client</span>
          <select
            value={filters.client}
            onChange={(e) => onFilterChange({ client: e.target.value })}
          >
            <option value="all">All clients</option>
            {clients.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Status</span>
          <select
            value={filters.status}
            onChange={(e) => onFilterChange({ status: e.target.value, focus: "" })}
          >
            <option value="all">All statuses</option>
            <option value="overdue">Overdue only</option>
            <option value="blocked">Blocked</option>
            <option value="client_review">Client review</option>
            <option value="in_progress">In progress</option>
            <option value="todo">To do</option>
            <option value="done">Done</option>
          </select>
        </label>

        <label className="field">
          <span>Priority</span>
          <select
            value={filters.priority}
            onChange={(e) => onFilterChange({ priority: e.target.value })}
          >
            <option value="all">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>
        </label>

        <label className="field">
          <span>Owner</span>
          <select
            value={filters.owner}
            onChange={(e) => onFilterChange({ owner: e.target.value })}
          >
            <option value="all">All team</option>
            {people.map((p) => (
              <option key={p.initials} value={p.initials}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        {viewMode === "list" && (
          <label className="field">
            <span>Group</span>
            <select value={groupBy} onChange={(e) => onGroupChange(e.target.value)}>
              <option value="urgency">Urgency</option>
              <option value="client">Client</option>
              <option value="status">Status</option>
              <option value="none">Flat list</option>
            </select>
          </label>
        )}

        <label className="field">
          <span>Sort</span>
          <select value={sortBy} onChange={(e) => onSortChange(e.target.value)}>
            <option value="urgency">Urgency</option>
            <option value="due">Due date</option>
            <option value="priority">Priority</option>
            <option value="client">Client</option>
          </select>
        </label>
      </div>

      {(active || mode === "overloaded") && (
        <div className="toolbar-meta">
          <div className="chip-row">
            <span className="meta-count">
              {active
                ? `Showing ${filteredCount} of ${totalCount} jobs`
                : `Overloaded view: ${totalCount} jobs (5× normal load)`}
            </span>
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className="filter-chip"
                onClick={() => onFilterChange(chip.clear)}
              >
                <span>{chip.label}</span>
                <X size={12} />
              </button>
            ))}
          </div>

          {active && (
            <button type="button" className="reset-btn" onClick={onReset}>
              <RotateCcw size={13} />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      )}
      </section>
    </div>
  );
}
