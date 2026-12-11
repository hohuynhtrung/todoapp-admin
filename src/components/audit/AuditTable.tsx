import { ArrowDownIcon, ArrowUpIcon, EyeIcon } from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import type { AuditEvent } from "@/types/audit";
import type { AuditOrder } from "@/utils/audit";
import { formatDateTime, formatRelativeTime } from "@/utils/format";
import ActionBadge from "./ActionBadge";

type Props = {
  rows: AuditEvent[];
  order: AuditOrder;
  onToggleOrder: () => void;
  onOpen: (event: AuditEvent) => void;
};

const th =
  "px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wide text-muted";

export default function AuditTable({
  rows,
  order,
  onToggleOrder,
  onOpen,
}: Props) {
  const Arrow = order === "newest" ? ArrowDownIcon : ArrowUpIcon;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-190 border-collapse text-[14px]">
        <thead className="bg-slate-50">
          <tr>
            <th
              scope="col"
              aria-sort={order === "newest" ? "descending" : "ascending"}
              className={th}
            >
              <button
                type="button"
                onClick={onToggleOrder}
                className="inline-flex items-center gap-1 uppercase tracking-wide hover:text-ink"
              >
                Time
                <Arrow width={13} height={13} />
              </button>
            </th>
            <th scope="col" className={th}>
              Actor
            </th>
            <th scope="col" className={th}>
              Action
            </th>
            <th scope="col" className={th}>
              Target
            </th>
            <th scope="col" className={`${th} hidden lg:table-cell`}>
              IP address
            </th>
            <th scope="col" className="w-12 px-4 py-3">
              <span className="sr-only">Details</span>
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((event) => (
            <tr
              key={event.id}
              onClick={() => onOpen(event)}
              className="cursor-pointer border-t border-line transition-colors hover:bg-slate-50"
            >
              <td className="whitespace-nowrap px-4 py-3">
                <p>{formatDateTime(event.at)}</p>
                <p className="text-[12px] text-muted">
                  {formatRelativeTime(event.at)}
                </p>
              </td>
              <td className="px-4 py-3">
                <span className="flex max-w-50 items-center gap-2.5">
                  <Avatar name={event.actor.name} size="sm" />
                  <span className="truncate font-medium">
                    {event.actor.name}
                  </span>
                </span>
              </td>
              <td className="px-4 py-3">
                <ActionBadge action={event.action} />
              </td>
              <td className="max-w-60 px-4 py-3">
                <span className="block truncate text-slate-700">
                  {event.target ?? "—"}
                </span>
              </td>
              <td className="hidden px-4 py-3 font-mono text-[13px] text-muted lg:table-cell">
                {event.ip}
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  type="button"
                  aria-label="View event details"
                  onClick={(e) => {
                    e.stopPropagation(); // tránh mở hai lần (dòng cũng bắt sự kiện bấm)
                    onOpen(event);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-slate-100 hover:text-ink"
                >
                  <EyeIcon width={18} height={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
