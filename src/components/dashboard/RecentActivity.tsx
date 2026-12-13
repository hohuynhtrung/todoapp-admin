import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { ACTION_META, CATEGORY_META } from "@/config/audit";
import type { AuditEvent } from "@/types/audit";
import { formatRelativeTime } from "@/utils/format";

export default function RecentActivity({ items }: { items: AuditEvent[] }) {
  return (
    <Card
      title="Recent activity"
      description="Latest access-related events"
      className="h-full"
    >
      {items.length === 0 ? (
        <p className="text-[14px] text-muted">Nothing has been recorded yet.</p>
      ) : (
        <ul className="-my-3 divide-y divide-line">
          {items.map((event) => {
            const meta = ACTION_META[event.action];
            return (
              <li key={event.id} className="flex items-start gap-3 py-3">
                <Avatar name={event.actor.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] leading-5">
                    <strong className="font-semibold">
                      {event.actor.name}
                    </strong>{" "}
                    {meta?.verb ?? event.action}
                    {event.target && (
                      <>
                        {" "}
                        <strong className="font-semibold">
                          {event.target}
                        </strong>
                      </>
                    )}
                  </p>
                  <p className="mt-0.5 text-[12px] text-muted">
                    {formatRelativeTime(event.at)}
                  </p>
                </div>
                {meta && (
                  <Badge tone={CATEGORY_META[meta.category].tone}>
                    {CATEGORY_META[meta.category].label}
                  </Badge>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
