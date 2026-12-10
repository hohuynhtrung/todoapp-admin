import { AlertIcon, LockIcon, UserPlusIcon } from "@/components/icons";
import Card from "@/components/ui/Card";
import type { AttentionItem } from "@/data/dashboard.mock";

const TONES = {
  danger: { box: "bg-rose-50 text-rose-600", icon: AlertIcon },
  warning: { box: "bg-amber-50 text-amber-600", icon: UserPlusIcon },
  info: { box: "bg-sky-50 text-sky-600", icon: LockIcon },
} as const;

export default function AttentionList({ items }: { items: AttentionItem[] }) {
  return (
    <Card
      title="Needs attention"
      description="Items to review"
      className="h-full"
    >
      <ul className="space-y-3">
        {items.map((item) => {
          const { box, icon: Icon } = TONES[item.tone];
          return (
            <li
              key={item.id}
              className="flex items-center gap-3 rounded-lg border border-line p-3"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${box}`}
              >
                <Icon width={18} height={18} />
              </span>
              <p className="min-w-0 flex-1 text-[14px] leading-5">
                <strong className="font-semibold">{item.count}</strong>{" "}
                {item.text}
              </p>
              <button
                type="button"
                className="shrink-0 text-[13px] font-medium text-brand-600 hover:underline"
              >
                Review
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
