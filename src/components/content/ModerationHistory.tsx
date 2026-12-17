import type { ModerationEntry } from "@/types/content";
import { formatRelativeTime } from "@/utils/format";

export default function ModerationHistory({
  entries,
}: {
  entries: ModerationEntry[];
}) {
  if (entries.length === 0) {
    return (
      <p className="mt-2 text-[13px] text-muted">No moderation actions yet.</p>
    );
  }
  return (
    <ul className="mt-2 space-y-3">
      {entries.map((e) => (
        <li
          key={e.id}
          className="rounded-lg border border-line p-3 text-[13px]"
        >
          <p>
            Hidden by <strong className="font-semibold">{e.moderator}</strong>{" "}
            <span className="text-muted">· {formatRelativeTime(e.at)}</span>
          </p>
          <p className="mt-1 text-slate-600">“{e.reason}”</p>
          {e.restoredAt && (
            <p className="mt-1 text-emerald-700">
              Restored {formatRelativeTime(e.restoredAt)}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
