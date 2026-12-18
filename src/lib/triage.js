import { diffDays } from "./format";

export const STATUS_META = {
  blocked: { label: "Blocked", order: 0 },
  client_review: { label: "Client review", order: 1 },
  in_progress: { label: "In progress", order: 2 },
  todo: { label: "To do", order: 3 },
  done: { label: "Done", order: 4 },
};

export const STATUS_ORDER = ["blocked", "client_review", "in_progress", "todo", "done"];

export const PRIORITY_RANK = {
  urgent: 4,
  high: 3,
  normal: 2,
  low: 1,
};

const STAGE_TYPES = {
  shoots: new Set(["Shoot Prep", "Storyboard", "Script"]),
  post: new Set([
    "Offline Cut",
    "Online Cut",
    "Colour Grade",
    "Sound Mix",
    "Edit Feedback",
    "Thumbnail",
    "Caption Copy",
  ]),
  deliveries: new Set(["Final Delivery"]),
};

export const EMPTY_FILTERS = {
  stage: "all",
  client: "all",
  status: "all",
  priority: "all",
  owner: "all",
  focus: "",
  search: "",
};

export function isOverdue(item, today) {
  return item.status !== "done" && item.due < today;
}

export function isBlocked(item) {
  return item.status === "blocked";
}

export function isDueToday(item, today) {
  return item.status !== "done" && item.due === today;
}

export function hasActiveFilters(filters) {
  return (
    filters.stage !== "all" ||
    filters.client !== "all" ||
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.owner !== "all" ||
    filters.focus !== "" ||
    filters.search.trim() !== ""
  );
}

export function getSummaryCounts(items, today) {
  let late = 0;
  let blocked = 0;
  let dueToday = 0;
  let clientReview = 0;
  let clientOverdue = 0;
  let done = 0;

  for (const item of items) {
    if (item.status === "done") {
      done++;
      continue;
    }
    const lateItem = item.due < today;
    if (lateItem) late++;
    if (item.status === "blocked") blocked++;
    if (item.due === today) dueToday++;
    if (item.status === "client_review") {
      clientReview++;
      if (lateItem) clientOverdue++;
    }
  }

  return {
    total: items.length,
    active: items.length - done,
    late,
    blocked,
    dueToday,
    clientReview,
    clientOverdue,
    done,
  };
}

// Mutually exclusive buckets so the split bar adds up to 100%.
export function getBreakdown(items, today) {
  const buckets = { late: 0, blocked: 0, client: 0, progress: 0, todo: 0, done: 0 };

  for (const item of items) {
    if (item.status === "done") buckets.done++;
    else if (item.due < today) buckets.late++;
    else if (item.status === "blocked") buckets.blocked++;
    else if (item.status === "client_review") buckets.client++;
    else if (item.status === "in_progress") buckets.progress++;
    else buckets.todo++;
  }

  return buckets;
}

export function getStageCounts(items) {
  const counts = { all: 0, shoots: 0, post: 0, deliveries: 0 };
  for (const item of items) {
    if (item.status === "done") continue;
    counts.all++;
    if (STAGE_TYPES.shoots.has(item.type)) counts.shoots++;
    else if (STAGE_TYPES.post.has(item.type)) counts.post++;
    else if (STAGE_TYPES.deliveries.has(item.type)) counts.deliveries++;
  }
  return counts;
}

export function getClientStats(items, clientsList, today) {
  const map = new Map(
    clientsList.map((client) => [
      client.name,
      { name: client.name, active: 0, late: 0, blocked: 0 },
    ])
  );

  for (const item of items) {
    if (item.status === "done") continue;
    const entry = map.get(item.client) || { name: item.client, active: 0, late: 0, blocked: 0 };
    entry.active++;
    if (item.due < today) entry.late++;
    if (item.status === "blocked") entry.blocked++;
    map.set(item.client, entry);
  }

  return Array.from(map.values());
}

export function getOwnerCounts(items) {
  const counts = new Map();
  for (const item of items) {
    if (item.status === "done") continue;
    for (const code of item.owners) {
      counts.set(code, (counts.get(code) || 0) + 1);
    }
  }
  return counts;
}

export function filterItems(items, filters, today, peopleMap) {
  const query = filters.search.trim().toLowerCase();
  const stageSet = filters.stage !== "all" ? STAGE_TYPES[filters.stage] : null;

  return items.filter((item) => {
    if (stageSet && !stageSet.has(item.type)) return false;
    if (filters.client !== "all" && item.client !== filters.client) return false;
    if (filters.owner !== "all" && !item.owners.includes(filters.owner)) return false;
    if (filters.priority !== "all" && item.priority !== filters.priority) return false;

    if (filters.status === "overdue") {
      if (!isOverdue(item, today)) return false;
    } else if (filters.status !== "all" && item.status !== filters.status) {
      return false;
    }

    if (filters.focus === "late" && !isOverdue(item, today)) return false;
    if (filters.focus === "blocked" && !isBlocked(item)) return false;
    if (filters.focus === "today" && !isDueToday(item, today)) return false;
    if (filters.focus === "client" && item.status !== "client_review") return false;

    if (query) {
      const ownerNames = item.owners.map((code) => peopleMap.get(code)?.name || "").join(" ");
      const haystack = [
        item.id,
        item.title,
        item.client,
        item.brand,
        item.type,
        item.owners.join(" "),
        ownerNames,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

function urgencyScore(item, today) {
  if (item.status === "done") return -1000;
  const overdue = item.due < today;
  const blocked = item.status === "blocked";
  const dueToday = item.due === today;

  if (overdue && blocked) return 500 + Math.abs(diffDays(today, item.due));
  if (overdue) return 400 + Math.abs(diffDays(today, item.due));
  if (blocked) return 300 + PRIORITY_RANK[item.priority] * 10;
  if (dueToday) return 200 + PRIORITY_RANK[item.priority] * 10;
  if (item.priority === "urgent") return 150;
  return 100 - Math.max(0, diffDays(today, item.due)) + PRIORITY_RANK[item.priority] * 5;
}

export function sortItems(items, sortBy, today) {
  return [...items].sort((a, b) => {
    const aDone = a.status === "done";
    const bDone = b.status === "done";
    if (aDone !== bDone) return aDone ? 1 : -1;

    if (sortBy === "due") {
      if (a.due !== b.due) return a.due.localeCompare(b.due);
      return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
    }

    if (sortBy === "priority") {
      const prioDiff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      if (prioDiff !== 0) return prioDiff;
      return a.due.localeCompare(b.due);
    }

    if (sortBy === "client") {
      const clientDiff = a.client.localeCompare(b.client);
      if (clientDiff !== 0) return clientDiff;
    }

    const scoreDiff = urgencyScore(b, today) - urgencyScore(a, today);
    if (scoreDiff !== 0) return scoreDiff;
    if (a.due !== b.due) return a.due.localeCompare(b.due);
    return a.id.localeCompare(b.id);
  });
}

export function groupItems(sortedItems, groupBy, today) {
  if (groupBy === "none") {
    return [
      {
        id: "all",
        title: "Matching jobs",
        hint: "Sorted by priority and due date",
        tone: "neutral",
        items: sortedItems,
        defaultCollapsed: false,
      },
    ];
  }

  if (groupBy === "client") {
    const byClient = new Map();
    for (const item of sortedItems) {
      if (!byClient.has(item.client)) byClient.set(item.client, []);
      byClient.get(item.client).push(item);
    }
    return Array.from(byClient.entries()).map(([client, list]) => {
      const lateCount = list.filter((i) => isOverdue(i, today)).length;
      const blockedCount = list.filter((i) => isBlocked(i)).length;
      const parts = [];
      if (lateCount) parts.push(`${lateCount} late`);
      if (blockedCount) parts.push(`${blockedCount} blocked`);
      return {
        id: `client-${client}`,
        title: client,
        hint: parts.length ? parts.join(" · ") : "On track",
        tone: lateCount ? "danger" : blockedCount ? "warn" : "neutral",
        items: list,
        defaultCollapsed: false,
      };
    });
  }

  if (groupBy === "status") {
    return STATUS_ORDER.map((status) => {
      const list = sortedItems.filter((item) => item.status === status);
      if (!list.length) return null;
      return {
        id: `status-${status}`,
        title: STATUS_META[status].label,
        hint: status === "client_review" ? "Waiting on client response" : "",
        tone: status === "blocked" ? "warn" : status === "client_review" ? "client" : status === "done" ? "done" : "neutral",
        items: list,
        defaultCollapsed: status === "done",
      };
    }).filter(Boolean);
  }

  // Default 10 am triage buckets: fires first, then today/urgent, client review, upcoming, done.
  const attention = [];
  const todayUrgent = [];
  const clientWaiting = [];
  const upcoming = [];
  const done = [];

  for (const item of sortedItems) {
    if (item.status === "done") done.push(item);
    else if (isOverdue(item, today) || isBlocked(item)) attention.push(item);
    else if (isDueToday(item, today) || item.priority === "urgent") todayUrgent.push(item);
    else if (item.status === "client_review") clientWaiting.push(item);
    else upcoming.push(item);
  }

  return [
    {
      id: "attention",
      title: "Needs attention — Late or blocked",
      hint: "Overdue deadlines and blocked work to unblock first",
      tone: "danger",
      items: attention,
      defaultCollapsed: false,
    },
    {
      id: "today",
      title: "Due today & urgent",
      hint: "Needs movement before end of day",
      tone: "accent",
      items: todayUrgent,
      defaultCollapsed: false,
    },
    {
      id: "client",
      title: "Waiting on client",
      hint: "In client review — follow up rather than internal production",
      tone: "client",
      items: clientWaiting,
      defaultCollapsed: false,
    },
    {
      id: "upcoming",
      title: "Upcoming",
      hint: "Scheduled ahead",
      tone: "neutral",
      items: upcoming,
      defaultCollapsed: false,
    },
    {
      id: "done",
      title: "Completed",
      hint: "Settled work, collapsed out of the way",
      tone: "done",
      items: done,
      defaultCollapsed: true,
    },
  ].filter((group) => group.items.length > 0);
}
