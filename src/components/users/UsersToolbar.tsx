import { SearchIcon } from "@/components/icons";
import SelectField from "@/components/ui/SelectField";
import { STATUS_FILTER_OPTIONS } from "@/config/user-options";
import { useRoles } from "@/contexts/roles-context";
import type { Role, UserStatus } from "@/types/user";

type Props = {
  query: string;
  onQueryChange: (value: string) => void;
  role: Role | "all";
  onRoleChange: (value: Role | "all") => void;
  status: UserStatus | "all";
  onStatusChange: (value: UserStatus | "all") => void;
  hasFilters: boolean;
  onClear: () => void;
};

export default function UsersToolbar({
  query,
  onQueryChange,
  role,
  onRoleChange,
  status,
  onStatusChange,
  hasFilters,
  onClear,
}: Props) {
  const { roles } = useRoles();
  const roleOptions = [
    { value: "all", label: "All roles" },
    ...roles.map((r) => ({ value: r.id, label: r.name })),
  ];
  return (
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
          placeholder="Search by name or email..."
          aria-label="Search users"
          className="h-10 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-[14px] outline-none placeholder:text-muted focus:border-brand-500"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SelectField
          label="Filter by role"
          value={role}
          onChange={onRoleChange}
          options={roleOptions}
          className="w-40"
        />
        <SelectField
          label="Filter by status"
          value={status}
          onChange={onStatusChange}
          options={STATUS_FILTER_OPTIONS}
          className="w-40"
        />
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
