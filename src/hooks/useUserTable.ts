import { useMemo, useState } from "react";
import type { AdminUser, Role, UserStatus } from "@/types/user";
import {
  filterUsers,
  sortUsers,
  type SortKey,
  type SortState,
} from "@/utils/users";

export function useUserTable(
  users: AdminUser[],
  {
    pageSize = 10,
    initialRole = "all",
  }: { pageSize?: number; initialRole?: Role | "all" } = {},
) {
  const [query, setQueryState] = useState("");
  const [role, setRoleState] = useState<Role | "all">(initialRole);
  const [status, setStatusState] = useState<UserStatus | "all">("all");
  const [sort, setSort] = useState<SortState>({
    key: "lastSignInAt",
    direction: "desc",
  });
  const [requestedPage, setPage] = useState(1);

  const filtered = useMemo(
    () => sortUsers(filterUsers(users, { query, role, status }), sort),
    [users, query, role, status, sort],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  // Sau khi lọc hoặc xóa, trang đang xem có thể không còn: lùi về trang cuối còn tồn tại
  const page = Math.min(requestedPage, totalPages);
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Đổi bộ lọc thì quay về trang 1
  const setQuery = (value: string) => {
    setQueryState(value);
    setPage(1);
  };
  const setRole = (value: Role | "all") => {
    setRoleState(value);
    setPage(1);
  };
  const setStatus = (value: UserStatus | "all") => {
    setStatusState(value);
    setPage(1);
  };
  const clearFilters = () => {
    setQueryState("");
    setRoleState("all");
    setStatusState("all");
    setPage(1);
  };

  const toggleSort = (key: SortKey) =>
    setSort((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { key, direction: key === "name" ? "asc" : "desc" },
    );

  return {
    query,
    role,
    status,
    setQuery,
    setRole,
    setStatus,
    clearFilters,
    hasFilters: query !== "" || role !== "all" || status !== "all",
    sort,
    toggleSort,
    page,
    setPage,
    pageSize,
    totalPages,
    total: filtered.length,
    rows,
  };
}
