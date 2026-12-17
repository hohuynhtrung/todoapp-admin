import { XIcon } from "@/components/icons";

type Props = { label: string; onClear: () => void };

export default function FilterChip({ label, onClear }: Props) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 py-1 pl-3 pr-1.5 text-[13px] font-medium text-brand-700">
      {label}
      <button
        type="button"
        onClick={onClear}
        aria-label={`Remove filter: ${label}`}
        className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-brand-100"
      >
        <XIcon width={12} height={12} />
      </button>
    </span>
  );
}
