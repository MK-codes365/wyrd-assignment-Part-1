import { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { formatLongDate, getAvatarClass, getTimingText } from "../lib/format";
import { isBlocked, isDueToday, isOverdue } from "../lib/triage";
import StatusBadge from "./StatusBadge";

export default function JobDrawer({
  item,
  today,
  peopleMap,
  onClose,
  onFilterOwner,
  onFilterClient,
  onFilterClientReview,
}) {
  const [copiedId, setCopiedId] = useState(null);

  if (!item) return null;

  const timingText = getTimingText(item, today);
  const overdue = isOverdue(item, today);
  const blocked = isBlocked(item);
  const dueToday = isDueToday(item, today);

  let noteBanner = "";
  let bannerClass = "drawer-banner";
  if (overdue && blocked) {
    noteBanner = `Blocked and ${timingText.toLowerCase()}. Needs unblocking immediately.`;
    bannerClass = "drawer-banner is-danger";
  } else if (overdue && item.status === "client_review") {
    noteBanner = `${timingText} while waiting on client feedback. Follow up with ${item.client}.`;
    bannerClass = "drawer-banner is-danger";
  } else if (overdue) {
    noteBanner = `${timingText}. Reassign or update deadline.`;
    bannerClass = "drawer-banner is-danger";
  } else if (blocked) {
    noteBanner = "Marked blocked — check dependencies before today's production standup.";
    bannerClass = "drawer-banner is-warn";
  } else if (dueToday) {
    noteBanner = "Targeted for completion today.";
  }

  async function handleCopyId() {
    try {
      await navigator.clipboard.writeText(item.id);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer" aria-label="Job details">
        <div className="drawer-top">
          <button type="button" className="copy-id-btn" onClick={handleCopyId} title="Copy job ID">
            <span className="row-id">{item.id}</span>
            {copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}
            <span>{copiedId === item.id ? "Copied" : "Copy"}</span>
          </button>

          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close details">
            <X size={15} />
            <span>Close</span>
          </button>
        </div>

        <div>
          <StatusBadge status={item.status} />
          <h2 className="drawer-title">{item.title}</h2>
        </div>

        {noteBanner && <div className={bannerClass}>{noteBanner}</div>}

        <dl className="drawer-meta-grid">
          <div className="meta-item">
            <dt>Client</dt>
            <dd>{item.client}</dd>
          </div>
          <div className="meta-item">
            <dt>Brand</dt>
            <dd>{item.brand}</dd>
          </div>
          <div className="meta-item">
            <dt>Deliverable type</dt>
            <dd>{item.type}</dd>
          </div>
          <div className="meta-item">
            <dt>Priority</dt>
            <dd>
              <span className={`priority-label ${item.priority}`}>{item.priority}</span>
            </dd>
          </div>
          <div className="meta-item">
            <dt>Due date</dt>
            <dd>{formatLongDate(item.due)}</dd>
          </div>
          <div className="meta-item">
            <dt>Schedule</dt>
            <dd>{timingText}</dd>
          </div>
        </dl>

        <div>
          <p className="drawer-section-label">Owners</p>
          <div className="drawer-owners">
            {item.owners.map((code) => {
              const person = peopleMap.get(code);
              return (
                <div key={code} className="drawer-person">
                  <div className="drawer-person-info">
                    <span className={getAvatarClass(code)}>{code}</span>
                    <div>
                      <div>{person ? person.name : code}</div>
                      <div className="drawer-person-role">
                        {person ? person.role : "Team member"}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="reset-btn"
                    onClick={() => onFilterOwner(code)}
                  >
                    View work
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="drawer-actions">
          <button
            type="button"
            className="reset-btn"
            onClick={() => onFilterClient(item.client)}
          >
            Filter by {item.client}
          </button>
          {item.status === "client_review" && (
            <button type="button" className="reset-btn" onClick={onFilterClientReview}>
              All client reviews
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
