import { ACTION_META, CATEGORY_META } from "@/config/audit";
import type { AuditCategory, AuditEvent } from "@/types/audit";
import { toCsv } from "./csv";

export type AuditFilters = {
  query: string;
  category: AuditCategory | "all";
  actor: string; // "all" = mọi người
  from: string; // "YYYY-MM-DD" hoặc "" (không giới hạn)
  to: string;
};
export type AuditOrder = "newest" | "oldest";

// "Trung changed the role of Minh Anh"
export const describeEvent = (e: AuditEvent) =>
  `${e.actor.name} ${ACTION_META[e.action].verb}${e.target ? ` ${e.target}` : ""}`;

export function filterEvents(
  events: AuditEvent[],
  { query, category, actor, from, to }: AuditFilters,
) {
  const q = query.trim().toLowerCase();
  // Ngày tính theo giờ địa phương: từ 00:00:00 của ngày From đến 23:59:59 của ngày To
  const fromMs = from ? new Date(`${from}T00:00:00`).getTime() : null;
  const toMs = to ? new Date(`${to}T23:59:59.999`).getTime() : null;

  return events.filter((e) => {
    if (category !== "all" && ACTION_META[e.action].category !== category)
      return false;
    if (actor !== "all" && e.actor.name !== actor) return false;

    const time = new Date(e.at).getTime();
    if (fromMs !== null && time < fromMs) return false;
    if (toMs !== null && time > toMs) return false;

    if (q) {
      const haystack = [
        describeEvent(e),
        e.actor.email ?? "",
        ACTION_META[e.action].label,
        e.ip,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function sortEvents(events: AuditEvent[], order: AuditOrder) {
  const sign = order === "newest" ? -1 : 1;
  return [...events].sort(
    (a, b) => (new Date(a.at).getTime() - new Date(b.at).getTime()) * sign,
  );
}

export function eventsToCsv(events: AuditEvent[]) {
  const header = [
    "Time (ISO)",
    "Actor",
    "Actor email",
    "Category",
    "Action",
    "Target",
    "Description",
    "IP address",
    "Device",
    "Location",
    "Changes",
  ];
  const rows = events.map((e) => {
    const meta = ACTION_META[e.action];
    return [
      e.at,
      e.actor.name,
      e.actor.email ?? "",
      CATEGORY_META[meta.category].label,
      meta.label,
      e.target ?? "",
      describeEvent(e),
      e.ip,
      e.device,
      e.location,
      e.changes
        .map((c) => `${c.label}: ${c.before ?? "-"} -> ${c.after ?? "-"}`)
        .join("; "),
    ];
  });
  return toCsv([header, ...rows]);
}
