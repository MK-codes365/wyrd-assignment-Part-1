import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Columns3, List, Menu, Moon, PanelLeftOpen, Sun } from "lucide-react";
import { CLIENTS, PEOPLE, PEOPLE_MAP, TODAY, buildItemsForMode } from "./lib/data";
import {
  EMPTY_FILTERS,
  filterItems,
  getBreakdown,
  getSummaryCounts,
  groupItems,
  hasActiveFilters,
  sortItems,
} from "./lib/triage";
import { formatLongDate } from "./lib/format";
import Sidebar from "./components/Sidebar";
import SummaryStrip from "./components/SummaryStrip";
import FilterBar from "./components/FilterBar";
import WorkList from "./components/WorkList";
import WorkBoard from "./components/WorkBoard";
import JobDrawer from "./components/JobDrawer";

const STAGE_TITLES = {
  all: "All work",
  shoots: "Shoots & pre-production",
  post: "Post-production",
  deliveries: "Final deliveries",
};

function getInitialTheme() {
  const current = document.documentElement.dataset.theme;
  return current === "dark" ? "dark" : "light";
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [mode, setMode] = useState("normal");
  const [viewMode, setViewMode] = useState("list");
  const [groupBy, setGroupBy] = useState("urgency");
  const [sortBy, setSortBy] = useState("urgency");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [selectedId, setSelectedId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [collapsedOverrides, setCollapsedOverrides] = useState(() => new Map());
  const [expandedLimits, setExpandedLimits] = useState(() => new Map());

  const searchRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("wyrd-theme", theme);
  }, [theme]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        if (selectedId) setSelectedId(null);
        else if (sidebarOpen) setSidebarOpen(false);
      } else if (
        event.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "SELECT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedId, sidebarOpen]);

  const allItems = useMemo(() => buildItemsForMode(mode), [mode]);
  const counts = useMemo(() => getSummaryCounts(allItems, TODAY), [allItems]);
  const breakdown = useMemo(() => getBreakdown(allItems, TODAY), [allItems]);

  const filteredItems = useMemo(
    () => filterItems(allItems, filters, TODAY, PEOPLE_MAP),
    [allItems, filters]
  );

  const sortedItems = useMemo(
    () => sortItems(filteredItems, sortBy, TODAY),
    [filteredItems, sortBy]
  );

  const groups = useMemo(
    () => groupItems(sortedItems, groupBy, TODAY),
    [sortedItems, groupBy]
  );

  const selectedItem = useMemo(
    () => (selectedId ? allItems.find((item) => item.id === selectedId) || null : null),
    [allItems, selectedId]
  );

  const activeFilters = hasActiveFilters(filters);

  let pageTitle = STAGE_TITLES[filters.stage] || "All work";
  if (filters.client !== "all") pageTitle = filters.client;
  else if (filters.owner !== "all") pageTitle = PEOPLE_MAP.get(filters.owner)?.name || filters.owner;
  else if (filters.status === "done") pageTitle = "Completed";

  let subtitle = `${counts.active} active · ${counts.done} done across ${CLIENTS.length} clients`;
  if (mode === "empty") subtitle = "0 items · empty state";
  else if (activeFilters) subtitle = `Showing ${filteredItems.length} of ${allItems.length} jobs`;

  function updateFilters(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  const handleModeChange = useCallback((nextMode) => {
    setMode(nextMode);
    setSelectedId(null);
    setExpandedLimits(new Map());
  }, []);

  const handleSelectStage = useCallback((stageId) => {
    if (stageId === "completed") {
      setFilters((prev) => ({
        ...prev,
        stage: "all",
        client: "all",
        owner: "all",
        focus: "",
        status: "done",
      }));
    } else {
      setFilters((prev) => ({
        ...prev,
        stage: stageId,
        client: "all",
        owner: "all",
        status: prev.status === "done" ? "all" : prev.status,
      }));
    }
    setSidebarOpen(false);
  }, []);

  const handleToggleClient = useCallback((clientName) => {
    setFilters((prev) => ({
      ...prev,
      client: prev.client === clientName ? "all" : clientName,
      stage: "all",
      owner: "all",
    }));
    setSidebarOpen(false);
  }, []);

  const handleToggleOwner = useCallback((initials) => {
    setFilters((prev) => ({
      ...prev,
      owner: prev.owner === initials ? "all" : initials,
      stage: "all",
      client: "all",
    }));
    setSidebarOpen(false);
  }, []);

  const handleFocusToggle = useCallback((focusId) => {
    setFilters((prev) => {
      const nextFocus = prev.focus === focusId ? "" : focusId;
      return { ...prev, focus: nextFocus, status: nextFocus ? "all" : prev.status };
    });
  }, []);

  const handleBarFilter = useCallback((type, value) => {
    setFilters((prev) => {
      if (type === "focus") {
        return { ...prev, focus: prev.focus === value ? "" : value, status: "all" };
      }
      return { ...prev, focus: "", status: prev.status === value ? "all" : value };
    });
  }, []);

  const handleToggleGroup = useCallback((groupId, nextCollapsed) => {
    setCollapsedOverrides((prev) => {
      const copy = new Map(prev);
      copy.set(groupId, nextCollapsed);
      return copy;
    });
  }, []);

  const handleShowMore = useCallback((key) => {
    setExpandedLimits((prev) => {
      const copy = new Map(prev);
      copy.set(key, Number.MAX_SAFE_INTEGER);
      return copy;
    });
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
  }, []);

  const handleCloseMobile = useCallback(() => setSidebarOpen(false), []);
  const handleCollapseDesktop = useCallback(() => setSidebarCollapsed(true), []);
  const handleLoadNormal = useCallback(() => handleModeChange("normal"), [handleModeChange]);

  return (
    <div className="app-shell">
      <Sidebar
        items={allItems}
        clients={CLIENTS}
        people={PEOPLE}
        filters={filters}
        today={TODAY}
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onCloseMobile={handleCloseMobile}
        onCollapseDesktop={handleCollapseDesktop}
        onSelectStage={handleSelectStage}
        onToggleClient={handleToggleClient}
        onToggleOwner={handleToggleOwner}
      />

      <main className={`main ${viewMode === "board" ? "is-board" : ""}`}>
        <header className="page-head">
          <div className="page-head-row">
            <div className="page-title-block">
              <div className="eyebrow-row">
                {sidebarCollapsed && (
                  <button
                    type="button"
                    className="icon-btn desktop-only"
                    onClick={() => setSidebarCollapsed(false)}
                    aria-label="Open sidebar"
                    title="Open sidebar"
                  >
                    <PanelLeftOpen size={15} />
                    <span>Sidebar</span>
                  </button>
                )}
                <button
                  type="button"
                  className="icon-btn mobile-only"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open navigation"
                >
                  <Menu size={16} />
                  <span>Menu</span>
                </button>
                <p className="eyebrow">Production · {formatLongDate(TODAY)}</p>
              </div>
              <h1>{pageTitle}</h1>
              <p className="subtitle">{subtitle}</p>
            </div>

            <div className="head-controls">
              <div className="segmented" role="group" aria-label="Dataset state">
                {[
                  { id: "normal", label: "Normal" },
                  { id: "empty", label: "Empty" },
                  { id: "overloaded", label: "5× Load" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`seg-btn ${mode === opt.id ? "is-active" : ""}`}
                    aria-pressed={mode === opt.id}
                    onClick={() => handleModeChange(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="segmented" role="group" aria-label="Layout view">
                <button
                  type="button"
                  className={`seg-btn ${viewMode === "list" ? "is-active" : ""}`}
                  aria-pressed={viewMode === "list"}
                  onClick={() => setViewMode("list")}
                >
                  <List size={14} />
                  <span>List</span>
                </button>
                <button
                  type="button"
                  className={`seg-btn ${viewMode === "board" ? "is-active" : ""}`}
                  aria-pressed={viewMode === "board"}
                  onClick={() => setViewMode("board")}
                >
                  <Columns3 size={14} />
                  <span>Board</span>
                </button>
              </div>

              <button
                type="button"
                className="theme-toggle"
                onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
                aria-label="Toggle color theme"
              >
                {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
                <span>{theme === "dark" ? "Light" : "Dark"}</span>
              </button>
            </div>
          </div>
        </header>

        <SummaryStrip
          counts={counts}
          breakdown={breakdown}
          focus={filters.focus}
          today={TODAY}
          onFocusToggle={handleFocusToggle}
          onBarFilter={handleBarFilter}
        />

        <FilterBar
          filters={filters}
          clients={CLIENTS}
          people={PEOPLE}
          peopleMap={PEOPLE_MAP}
          groupBy={groupBy}
          sortBy={sortBy}
          viewMode={viewMode}
          mode={mode}
          totalCount={allItems.length}
          filteredCount={filteredItems.length}
          searchRef={searchRef}
          onFilterChange={updateFilters}
          onGroupChange={(val) => {
            setGroupBy(val);
            setCollapsedOverrides(new Map());
          }}
          onSortChange={setSortBy}
          onReset={handleResetFilters}
        />

        {viewMode === "list" ? (
          <WorkList
            groups={groups}
            mode={mode}
            filters={filters}
            collapsedOverrides={collapsedOverrides}
            expandedLimits={expandedLimits}
            hasFilters={activeFilters}
            today={TODAY}
            peopleMap={PEOPLE_MAP}
            onToggleGroup={handleToggleGroup}
            onShowMore={handleShowMore}
            onSelectItem={setSelectedId}
            onResetFilters={handleResetFilters}
            onLoadNormal={handleLoadNormal}
          />
        ) : (
          <WorkBoard
            items={sortedItems}
            mode={mode}
            expandedLimits={expandedLimits}
            hasFilters={activeFilters}
            today={TODAY}
            peopleMap={PEOPLE_MAP}
            onShowMore={handleShowMore}
            onSelectItem={setSelectedId}
            onResetFilters={handleResetFilters}
            onLoadNormal={handleLoadNormal}
          />
        )}
      </main>

      <JobDrawer
        item={selectedItem}
        today={TODAY}
        peopleMap={PEOPLE_MAP}
        onClose={() => setSelectedId(null)}
        onFilterOwner={(code) => {
          updateFilters({ owner: code });
          setSelectedId(null);
        }}
        onFilterClient={(client) => {
          updateFilters({ client });
          setSelectedId(null);
        }}
        onFilterClientReview={() => {
          updateFilters({ status: "client_review", focus: "" });
          setSelectedId(null);
        }}
      />
    </div>
  );
}
