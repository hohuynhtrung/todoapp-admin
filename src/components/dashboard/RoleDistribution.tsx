import Card from "@/components/ui/Card";
import type { RoleCount } from "@/data/dashboard.mock";

// Mỗi vai trò một màu (theo thứ tự trong dữ liệu)
const COLORS = [
  "bg-brand-500",
  "bg-orange-400",
  "bg-amber-300",
  "bg-sky-500",
  "bg-slate-300",
];

export default function RoleDistribution({ data }: { data: RoleCount[] }) {
  const total = data.reduce((sum, r) => sum + r.count, 0);

  return (
    <Card
      title="Users by role"
      description={`${total.toLocaleString("en-US")} users in total`}
      className="h-full"
    >
      {/* Thanh tổng hợp */}
      <div
        className="flex h-2.5 overflow-hidden rounded-full bg-slate-100"
        aria-hidden="true"
      >
        {data.map((r, i) => (
          <div
            key={r.role}
            className={COLORS[i % COLORS.length]}
            style={{ width: `${(r.count / total) * 100}%` }}
          />
        ))}
      </div>

      <ul className="mt-5 space-y-3">
        {data.map((r, i) => (
          <li
            key={r.role}
            className="flex items-center justify-between gap-3 text-[14px]"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${COLORS[i % COLORS.length]}`}
              />
              <span className="truncate">{r.role}</span>
            </span>
            <span className="flex shrink-0 items-baseline gap-2">
              <span className="font-semibold">
                {r.count.toLocaleString("en-US")}
              </span>
              <span className="w-12 text-right text-[12px] text-muted">
                {((r.count / total) * 100).toFixed(1)}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
