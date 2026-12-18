import { memo } from "react";
import { AlertTriangle, Ban, Clock, MessageSquare } from "lucide-react";
import { formatShortDate } from "../lib/format";

const BAR_SEGMENTS = [
  { key: "late", label: "Late", filterType: "focus", filterValue: "late" },
  { key: "blocked", label: "Blocked (on time)", filterType: "status", filterValue: "blocked" },
  { key: "client", label: "Client review (on time)", filterType: "status", filterValue: "client_review" },
  { key: "progress", label: "In progress", filterType: "status", filterValue: "in_progress" },
  { key: "todo", label: "To do", filterType: "status", filterValue: "todo" },
  { key: "done", label: "Done", filterType: "status", filterValue: "done" },
];

function SummaryStrip({ counts, breakdown, focus, today, onFocusToggle, onBarFilter }) {
  const cards = [
    {
      id: "late",
      label: "Late",
      value: counts.late,
      note: counts.late > 0 ? "Past due date" : "Nothing overdue",
      tone: counts.late > 0 ? "danger" : "neutral",
      Icon: AlertTriangle,
    },
    {
      id: "blocked",
      label: "Blocked",
      value: counts.blocked,
      note: counts.blocked > 0 ? "Needs unblocking" : "No blockers",
      tone: counts.blocked > 0 ? "warn" : "neutral",
      Icon: Ban,
    },
    {
      id: "today",
      label: "Due today",
      value: counts.dueToday,
      note: `${formatShortDate(today)} target`,
      tone: counts.dueToday > 0 ? "accent" : "neutral",
      Icon: Clock,
    },
    {
      id: "client",
      label: "Waiting on client",
      value: counts.clientReview,
      note:
        counts.clientOverdue > 0
          ? `${counts.clientOverdue} overdue — chase client`
          : "In client review",
      tone: counts.clientReview > 0 ? "client" : "neutral",
      Icon: MessageSquare,
    },
  ];

  const activeSegments = BAR_SEGMENTS.filter((seg) => (breakdown[seg.key] || 0) > 0);

  return (
    <section className="summary-section" aria-label="10 am triage summary">
      <div className="summary-grid">
        {cards.map(({ id, label, value, note, tone, Icon }) => {
          const active = focus === id;
          return (
            <button
              key={id}
              type="button"
              className={`summary-card ${active ? "is-active" : ""}`}
              data-tone={tone}
              aria-pressed={active}
              onClick={() => onFocusToggle(id)}
            >
              <div className="summary-card-top">
                <span className="summary-label">{label}</span>
                <span className="summary-icon" data-tone={tone}>
                  <Icon size={15} />
                </span>
              </div>
              <span className="summary-value">{value}</span>
              <span className="summary-note">{note}</span>
            </button>
          );
        })}
      </div>

      {counts.total > 0 && (
        <div className="breakdown-card" aria-label="Workload split">
          <div className="breakdown-top">
            <span className="breakdown-title">Workload split</span>
            <span className="breakdown-hint">{counts.total} jobs · click any segment to filter</span>
          </div>
          <div className="breakdown-track">
            {activeSegments.map((seg) => {
              const val = breakdown[seg.key];
              const pct = ((val / counts.total) * 100).toFixed(1);
              return (
                <button
                  key={seg.key}
                  type="button"
                  className={`breakdown-seg seg-${seg.key}`}
                  style={{ width: `${pct}%` }}
                  title={`${seg.label}: ${val} jobs (${pct}%)`}
                  aria-label={`${seg.label}: ${val} jobs`}
                  onClick={() => onBarFilter(seg.filterType, seg.filterValue)}
                />
              );
            })}
          </div>
          <div className="breakdown-legend">
            {activeSegments.map((seg) => (
              <button
                key={seg.key}
                type="button"
                className="legend-btn"
                onClick={() => onBarFilter(seg.filterType, seg.filterValue)}
              >
                <span className={`legend-dot seg-${seg.key}`} />
                <span>{seg.label}</span>
                <span className="legend-count">{breakdown[seg.key]}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default memo(SummaryStrip);
