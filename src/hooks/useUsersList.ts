import { useState } from "react";
import { usersApi, type UsersQuery } from "@/api/endpoints";
import type { Role, UserStatus } from "@/types/user";
import type { SortKey, SortState } from "@/utils/users";
import { useDebouncedValue } from "./useDebouncedValue";
import { useQuery } from "./useQuery";

type Options = { pageSize: number; initialRole: Role | "all" };

// Tìm kiếm, lọc, sắp xếp, phân trang đều do server làm; hook chỉ giữ trạng thái bộ lọc
export function useUsersList({ pageSize, initialRole }: Options) {
  const [query, setQueryState] = useState("");
  const [role, setRoleState] = useState<Role | "all">(initialRole);
  const [status, setStatusState] = useState<UserStatus | "all">("all");
  const [sort, setSort] = useState<SortState>({
    key: "lastSignInAt",
    direction: "desc",
  });
  const [requestedPage, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query, 300); // gõ xong 300 ms mới gọi server

  const params: UsersQuery = {
    q: debouncedQuery.trim(),
    role: role === "all" ? undefined : role,
    status: status === "all" ? undefined : status,
    sort: sort.key,
    order: sort.direction,
    page: requestedPage,
    pageSize,
  };
  const result = useQuery(JSON.stringify(params), () => usersApi.list(params));

  const total = result.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  // Sau khi xóa, trang đang xem có thể không còn: lùi về trang cuối còn tồn tại
  if (result.data && !result.loading && requestedPage > totalPages)
    setPage(totalPages);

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
    page: Math.min(requestedPage, totalPages),
    setPage,
    pageSize,
    totalPages,
    total,
    rows: result.data?.items ?? [],
    data: result.data,
    loading: result.loading,
    error: result.error,
    reload: result.reload,
  };
}
