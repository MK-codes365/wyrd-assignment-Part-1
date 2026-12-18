import { STATUS_META } from "../lib/triage";

export default function StatusBadge({ status }) {
  const label = STATUS_META[status]?.label || status;
  return <span className={`status-pill ${status}`}>{label}</span>;
}
