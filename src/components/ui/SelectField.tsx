import type { ChangeEvent } from "react";
import { ChevronDownIcon } from "@/components/icons";

type Props<T extends string> = {
  label: string; // tên đọc cho trình đọc màn hình
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  disabled?: boolean;
  className?: string;
};

export default function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  disabled,
  className = "",
}: Props<T>) {
  return (
    <div className={`relative ${className}`}>
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(e: ChangeEvent<HTMLSelectElement>) =>
          onChange(e.target.value as T)
        }
        className="h-10 w-full appearance-none rounded-lg border border-line bg-white pl-3 pr-9 text-[14px] outline-none focus:border-brand-500 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-muted"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        width={16}
        height={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
      />
    </div>
  );
}
