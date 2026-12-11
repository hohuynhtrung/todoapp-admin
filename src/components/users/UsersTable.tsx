import { ArrowDownIcon, ArrowUpIcon } from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Checkbox from "@/components/ui/Checkbox";
import type { AdminUser } from "@/types/user";
import { formatDateTime, formatRelativeTime } from "@/utils/format";
import { useUserGuards } from "@/hooks/useUserGuards";
import { type SortKey, type SortState } from "@/utils/users";
import RoleBadge from "./RoleBadge";
import StatusBadge from "./StatusBadge";
import type { UserAction } from "./user-actions";
import UserRowMenu from "./UserRowMenu";
import { useRoles } from "@/contexts/roles-context";

type Props = {
  rows: AdminUser[];
  sort: SortState;
  onSort: (key: SortKey) => void;
  selected: Set<string>;
  onToggle: (id: string) => void;
  onTogglePage: (on: boolean) => void;
  onOpen: (user: AdminUser) => void;
  onAction: (action: UserAction, user: AdminUser) => void;
};

const thBase =
  "px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wide text-muted";

function SortHeader({
  label,
  sortKey,
  sort,
  onSort,
  className = "",
}: {
  label: string;
  sortKey: SortKey;
  sort: SortState;
  onSort: (key: SortKey) => void;
  className?: string;
}) {
  const active = sort.key === sortKey;
  const Arrow = sort.direction === "asc" ? ArrowUpIcon : ArrowDownIcon;
  return (
    <th
      scope="col"
      aria-sort={
        active
          ? sort.direction === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
      className={`${thBase} ${className}`}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="inline-flex items-center gap-1 uppercase tracking-wide hover:text-ink"
      >
        {label}
        {active && <Arrow width={13} height={13} />}
      </button>
    </th>
  );
}

export default function UsersTable({
  rows,
  sort,
  onSort,
  selected,
  onToggle,
  onTogglePage,
  onOpen,
  onAction,
}: Props) {
  const { canBulk, isUntouchable, isSelf } = useUserGuards();
  const selectable = rows.filter((u) => !isUntouchable(u));
  const allSelected =
    selectable.length > 0 && selectable.every((u) => selected.has(u.id));
  const someSelected = selectable.some((u) => selected.has(u.id));

  const { getRole } = useRoles();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-180 border-collapse text-[14px]">
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className="w-12 px-4 py-3">
              <Checkbox
                label="Select all users on this page"
                checked={allSelected}
                indeterminate={someSelected && !allSelected}
                disabled={selectable.length === 0}
                onChange={onTogglePage}
              />
            </th>
            <SortHeader
              label="User"
              sortKey="name"
              sort={sort}
              onSort={onSort}
            />
            <th scope="col" className="w-12 px-4 py-3">
              {canBulk && (
                <Checkbox
                  label="Select all users on this page"
                  checked={allSelected}
                  indeterminate={someSelected && !allSelected}
                  disabled={selectable.length === 0}
                  onChange={onTogglePage}
                />
              )}
            </th>
            <SortHeader
              label="Last sign-in"
              sortKey="lastSignInAt"
              sort={sort}
              onSort={onSort}
              className="hidden md:table-cell"
            />
            <th scope="col" className="w-12 px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((user) => {
            const isSelected = selected.has(user.id);
            const untouchable = isUntouchable(user);
            const hasAdminAccess =
              (getRole(user.role)?.permissions.length ?? 0) > 0;
            return (
              <tr
                key={user.id}
                className={`border-t border-line transition-colors hover:bg-slate-50 ${
                  isSelected ? "bg-brand-50/40" : ""
                }`}
              >
                <td className="px-4 py-3">
                  {canBulk && (
                    <Checkbox
                      label={`Select ${user.name}`}
                      checked={isSelected}
                      disabled={untouchable}
                      title={
                        untouchable
                          ? isSelf(user)
                            ? "You can’t select your own account for bulk actions."
                            : "Super admins can’t be selected for bulk actions."
                          : undefined
                      }
                      onChange={() => onToggle(user.id)}
                    />
                  )}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onOpen(user)}
                    className="flex max-w-70 items-center gap-3 text-left"
                  >
                    <Avatar name={user.name} />
                    <span className="min-w-0 leading-tight">
                      <span className="block truncate font-medium hover:underline">
                        {user.name}
                      </span>
                      <span className="block truncate text-[13px] text-muted">
                        {user.email}
                      </span>
                    </span>
                  </button>
                </td>
                <td className="px-4 py-3">
                  <RoleBadge role={user.role} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={user.status} />
                </td>
                <td className="hidden px-4 py-3 lg:table-cell">
                  {user.twoFactor ? (
                    <Badge tone="success">On</Badge>
                  ) : (
                    // Người có quyền quản trị mà chưa bật 2FA thì cảnh báo
                    <Badge tone={hasAdminAccess ? "warning" : "neutral"}>
                      Off
                    </Badge>
                  )}
                </td>
                <td
                  className="hidden whitespace-nowrap px-4 py-3 text-muted md:table-cell"
                  title={
                    user.lastSignInAt
                      ? formatDateTime(user.lastSignInAt)
                      : undefined
                  }
                >
                  {formatRelativeTime(user.lastSignInAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <UserRowMenu user={user} onAction={onAction} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
