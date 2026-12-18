import { memo } from "react";
import { CheckCircle2, Clapperboard, LayoutGrid, PackageCheck, PanelLeftClose, SlidersHorizontal, X } from "lucide-react";
import { getClientStats, getOwnerCounts, getStageCounts } from "../lib/triage";
import { getAvatarClass } from "../lib/format";

const STAGE_ITEMS = [
  { id: "all", label: "All work", Icon: LayoutGrid },
  { id: "shoots", label: "Shoots", Icon: Clapperboard },
  { id: "post", label: "Post", Icon: SlidersHorizontal },
  { id: "deliveries", label: "Deliveries", Icon: PackageCheck },
  { id: "completed", label: "Completed", Icon: CheckCircle2 },
];

function Sidebar({
  items,
  clients,
  people,
  filters,
  today,
  isOpen,
  isCollapsed,
  onCloseMobile,
  onCollapseDesktop,
  onSelectStage,
  onToggleClient,
  onToggleOwner,
}) {
  const stageCounts = getStageCounts(items);
  const clientStats = getClientStats(items, clients, today);
  const ownerCounts = getOwnerCounts(items);

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}

      <aside
        className={`sidebar ${isOpen ? "is-open" : ""} ${isCollapsed ? "is-collapsed" : ""}`}
        aria-label="Workspace navigation"
      >
        <div className="sidebar-top">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true" />
            <span>Workspace</span>
          </div>
          <button
            type="button"
            className="icon-btn sidebar-close-btn desktop-only"
            onClick={onCollapseDesktop}
            aria-label="Close sidebar"
            title="Close sidebar"
          >
            <PanelLeftClose size={15} />
          </button>
          <button
            type="button"
            className="icon-btn sidebar-close-btn mobile-only"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            title="Close navigation"
          >
            <X size={15} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-label">Production</p>
          {STAGE_ITEMS.map(({ id, label, Icon }) => {
            const active =
              id === "completed"
                ? filters.status === "done" && filters.client === "all" && filters.owner === "all"
                : filters.status !== "done" &&
                  filters.stage === id &&
                  filters.client === "all" &&
                  filters.owner === "all";
            return (
              <button
                key={id}
                type="button"
                className={`nav-btn ${active ? "is-active" : ""}`}
                onClick={() => onSelectStage(id)}
              >
                <span className="nav-name">
                  <Icon size={15} className="nav-icon" />
                  <span>{label}</span>
                </span>
                <span className="nav-count">{stageCounts[id]}</span>
              </button>
            );
          })}

          <p className="nav-label">Clients</p>
          {clientStats.map((client) => {
            const active = filters.client === client.name;
            return (
              <button
                key={client.name}
                type="button"
                className={`nav-btn ${active ? "is-active" : ""}`}
                onClick={() => onToggleClient(client.name)}
              >
                <span className="nav-name">{client.name}</span>
                <span className="nav-badges">
                  {client.late > 0 ? (
                    <span className="nav-flag">{client.late} late</span>
                  ) : client.blocked > 0 ? (
                    <span className="nav-flag is-warn">{client.blocked} blk</span>
                  ) : null}
                  <span className="nav-count">{client.active}</span>
                </span>
              </button>
            );
          })}

          <p className="nav-label">Team</p>
          {people.map((person) => {
            const active = filters.owner === person.initials;
            const count = ownerCounts.get(person.initials) || 0;
            return (
              <button
                key={person.initials}
                type="button"
                className={`nav-btn ${active ? "is-active" : ""}`}
                onClick={() => onToggleOwner(person.initials)}
                title={`${person.name} · ${person.role}`}
              >
                <span className="nav-name">
                  <span className={`${getAvatarClass(person.initials)} avatar-sm`}>
                    {person.initials}
                  </span>
                  <span>{person.name}</span>
                </span>
                <span className="nav-count">{count}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <kbd>/</kbd> search · <kbd>Esc</kbd> close
        </div>
      </aside>
    </>
  );
}

export default memo(Sidebar);
