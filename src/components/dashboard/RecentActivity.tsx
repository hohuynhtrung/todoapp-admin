import Avatar from "@/components/ui/Avatar";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import type { ActivityItem, ActivityKind } from "@/data/dashboard.mock";

const KINDS: Record<ActivityKind, { label: string; tone: BadgeTone }> = {
  role: { label: "Role change", tone: "info" },
  security: { label: "Security", tone: "danger" },
  invite: { label: "Invitation", tone: "neutral" },
  permission: { label: "Permissions", tone: "warning" },
  account: { label: "Account", tone: "brand" },
};

export default function RecentActivity({ items }: { items: ActivityItem[] }) {
  return (
    <Card
      title="Recent activity"
      description="Latest access-related events"
      className="h-full"
    >
      <ul className="-my-3 divide-y divide-line">
        {items.map((item) => {
          const kind = KINDS[item.kind];
          return (
            <li key={item.id} className="flex items-start gap-3 py-3">
              <Avatar name={item.actor} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] leading-5">
                  <strong className="font-semibold">{item.actor}</strong>{" "}
                  {item.action}{" "}
                  <strong className="font-semibold">{item.target}</strong>
                </p>
                <p className="mt-0.5 text-[12px] text-muted">{item.time}</p>
              </div>
              <Badge tone={kind.tone}>{kind.label}</Badge>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
