import { SearchIcon } from "@/components/icons";
import SelectField from "@/components/ui/SelectField";
import { CATEGORY_FILTER_OPTIONS } from "@/config/audit";
import type { AuditCategory } from "@/types/audit";

type Props = {
  query: string;
  onQueryChange: (value: string) => void;
  category: AuditCategory | "all";
  onCategoryChange: (value: AuditCategory | "all") => void;
  actor: string; // id người thực hiện, "system" hoặc "all"
  actors: { id: string; name: string }[];
  onActorChange: (value: string) => void;
  from: string;
  onFromChange: (value: string) => void;
  to: string;
  onToChange: (value: string) => void;
  hasFilters: boolean;
  onClear: () => void;
};

const dateInput =
  "h-10 rounded-lg border border-line bg-white px-3 text-[14px] text-ink outline-none focus:border-brand-500";

export default function AuditToolbar({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  actor,
  actors,
  onActorChange,
  from,
  onFromChange,
  to,
  onToChange,
  hasFilters,
  onClear,
}: Props) {
  const actorOptions = [
    { value: "all", label: "All actors" },
    ...actors.map((a) => ({ value: a.id, label: a.name })),
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon
            width={18}
            height={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by person, event, email or IP..."
            aria-label="Search audit logs"
            className="h-10 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-[14px] outline-none placeholder:text-muted focus:border-brand-500"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <SelectField
            label="Filter by category"
            value={category}
            onChange={onCategoryChange}
            options={CATEGORY_FILTER_OPTIONS}
            className="w-44"
          />
          <SelectField
            label="Filter by actor"
            value={actor}
            onChange={onActorChange}
            options={actorOptions}
            className="w-44"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label className="flex items-center gap-2 text-[13px] text-muted">
          From
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => onFromChange(e.target.value)}
            className={dateInput}
          />
        </label>
        <label className="flex items-center gap-2 text-[13px] text-muted">
          To
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => onToChange(e.target.value)}
            className={dateInput}
          />
        </label>
        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="text-[13px] font-medium text-brand-600 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
