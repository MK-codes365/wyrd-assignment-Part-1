const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parseIsoUtc(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function addDaysIso(iso, deltaDays) {
  const date = parseIsoUtc(iso);
  date.setUTCDate(date.getUTCDate() + deltaDays);
  return date.toISOString().slice(0, 10);
}

// Whole-day difference (toIso - fromIso) in UTC so local timezones never shift dates.
export function diffDays(fromIso, toIso) {
  const msPerDay = 86400000;
  return Math.round((parseIsoUtc(toIso) - parseIsoUtc(fromIso)) / msPerDay);
}

export function formatShortDate(iso) {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

export function formatLongDate(iso) {
  const date = parseIsoUtc(iso);
  return `${WEEKDAYS[date.getUTCDay()]}, ${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export function formatDueBadge(dueIso, todayIso, status) {
  if (status === "done") return "";
  const delta = diffDays(todayIso, dueIso);
  if (delta < 0) return `${Math.abs(delta)}d late`;
  if (delta === 0) return "Today";
  if (delta === 1) return "Tomorrow";
  if (delta <= 7) return `In ${delta}d`;
  return "";
}

export function getTimingText(item, todayIso) {
  if (item.status === "done") return "Completed";
  const delta = diffDays(todayIso, item.due);
  if (delta < 0) return `${Math.abs(delta)} day${Math.abs(delta) === 1 ? "" : "s"} overdue`;
  if (delta === 0) return "Due today";
  if (delta === 1) return "Due tomorrow";
  return `Due in ${delta} days`;
}

// Pick a stable muted color slot from initials so each teammate keeps one badge color.
export function getAvatarClass(initials) {
  const code = String(initials || "");
  let sum = 0;
  for (let i = 0; i < code.length; i++) sum += code.charCodeAt(i);
  return `avatar avatar-${sum % 7}`;
}
