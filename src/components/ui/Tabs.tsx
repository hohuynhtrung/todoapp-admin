type Props<T extends string> = {
  label: string; // tên đọc cho trình đọc màn hình
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
};

export default function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: Props<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex gap-1 overflow-x-auto border-b border-line"
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-[14px] font-medium transition-colors ${
              active
                ? "border-brand-500 text-brand-700"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
