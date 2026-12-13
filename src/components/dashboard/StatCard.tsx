import type { ComponentType, SVGProps } from "react";
import { ArrowDownIcon, ArrowUpIcon } from "@/components/icons";
import Card from "@/components/ui/Card";

type Props = {
  label: string;
  value: string;
  delta: number | null; // % thay đổi so với kỳ trước; null = không có số liệu để so sánh
  deltaNote: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  invertTrend?: boolean; // true: giảm là tốt (ví dụ số lần đăng nhập thất bại)
};

export default function StatCard({
  label,
  value,
  delta,
  deltaNote,
  icon: Icon,
  invertTrend = false,
}: Props) {
  const up = (delta ?? 0) >= 0;
  const good = invertTrend ? !up : up;
  const Arrow = up ? ArrowUpIcon : ArrowDownIcon;

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-muted">{label}</p>
          <p className="mt-2 text-[28px] font-bold leading-none tracking-tight">
            {value}
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Icon width={20} height={20} />
        </span>
      </div>
      <p className="mt-4 flex items-center gap-1.5 text-[13px]">
        {delta !== null && (
          <span
            className={`inline-flex items-center gap-0.5 font-semibold ${good ? "text-emerald-600" : "text-rose-600"}`}
          >
            <Arrow width={14} height={14} />
            {Math.abs(delta)}%
          </span>
        )}
        <span className="text-muted">{deltaNote}</span>
      </p>
    </Card>
  );
}
