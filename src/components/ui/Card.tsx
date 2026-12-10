import type { ReactNode } from "react";

type Props = {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

export default function Card({
  title,
  description,
  action,
  className = "",
  children,
}: Props) {
  const hasHeader = Boolean(title || action);
  return (
    <section
      className={`rounded-xl border border-line bg-white shadow-sm ${className}`}
    >
      {hasHeader && (
        <header className="flex items-start justify-between gap-4 px-5 pt-5">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-semibold">{title}</h2>}
            {description && (
              <p className="mt-0.5 text-[13px] text-muted">{description}</p>
            )}
          </div>
          {action}
        </header>
      )}
      <div className={hasHeader ? "px-5 pb-5 pt-4" : "p-5"}>{children}</div>
    </section>
  );
}
