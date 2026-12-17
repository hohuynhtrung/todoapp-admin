export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string) {
  const time = new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${formatDate(iso)} · ${time}`;
}

export function formatRelativeTime(iso: string | null, now = Date.now()) {
  if (!iso) return "Never";
  const minutes = Math.floor(
    Math.max(0, now - new Date(iso).getTime()) / 60_000,
  );
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ${days === 1 ? "day" : "days"} ago`;
  return formatDate(iso);
}

export const plural = (n: number, word: string) =>
  `${n} ${n === 1 ? word : `${word}s`}`;

// "2026-12-14" (chỉ có ngày) -> "Dec 14, 2026", không bị lệch múi giờ
export const formatDay = (day: string) =>
  new Date(`${day}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
