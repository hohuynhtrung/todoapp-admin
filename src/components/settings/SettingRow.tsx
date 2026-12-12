import type { ReactNode } from "react";

type Props = { title: string; description?: string; children: ReactNode };

// Dòng "tên và mô tả bên trái, điều khiển bên phải". Đặt trong thẻ cha có `divide-y divide-line`
export default function SettingRow({ title, description, children }: Props) {
  return (
    <div className="flex items-start justify-between gap-6 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-[14px] font-medium">{title}</p>
        {description && (
          <p className="mt-0.5 text-[13px] leading-5 text-muted">
            {description}
          </p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
