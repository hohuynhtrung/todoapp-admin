import { useState } from "react";
import { TZ_OFFSET, auditApi, type AuditQuery } from "@/api/endpoints";
import type { AuditCategory } from "@/types/audit";
import type { AuditOrder } from "@/utils/audit";
import { useDebouncedValue } from "./useDebouncedValue";
import { useQuery } from "./useQuery";

export function useAuditList(pageSize: number) {
  const [query, setQueryState] = useState("");
  const [category, setCategoryState] = useState<AuditCategory | "all">("all");
  const [actor, setActorState] = useState("all"); // id người thực hiện, hoặc "system"
  const [from, setFromState] = useState("");
  const [to, setToState] = useState("");
  const [order, setOrder] = useState<AuditOrder>("newest");
  const [requestedPage, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query, 300);

  // Bộ lọc dùng chung cho danh sách và xuất CSV
  const filters: Omit<AuditQuery, "page" | "pageSize"> = {
    q: debouncedQuery.trim(),
    category: category === "all" ? undefined : category,
    actor: actor === "all" ? undefined : actor,
    from: from || undefined,
    to: to || undefined,
    tzOffset: TZ_OFFSET,
    order,
  };
  const params: AuditQuery = { ...filters, page: requestedPage, pageSize };
  const result = useQuery(JSON.stringify(params), () => auditApi.list(params));

  const total = result.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (result.data && !result.loading && requestedPage > totalPages)
    setPage(totalPages);

  const resetPage = () => setPage(1);
  const setQuery = (v: string) => {
    setQueryState(v);
    resetPage();
  };
  const setCategory = (v: AuditCategory | "all") => {
    setCategoryState(v);
    resetPage();
  };
  const setActor = (v: string) => {
    setActorState(v);
    resetPage();
  };
  const setFrom = (v: string) => {
    setFromState(v);
    resetPage();
  };
  const setTo = (v: string) => {
    setToState(v);
    resetPage();
  };
  const clearFilters = () => {
    setQueryState("");
    setCategoryState("all");
    setActorState("all");
    setFromState("");
    setToState("");
    resetPage();
  };
  const toggleOrder = () =>
    setOrder((prev) => (prev === "newest" ? "oldest" : "newest"));

  return {
    query,
    category,
    actor,
    from,
    to,
    setQuery,
    setCategory,
    setActor,
    setFrom,
    setTo,
    clearFilters,
    hasFilters:
      query !== "" ||
      category !== "all" ||
      actor !== "all" ||
      from !== "" ||
      to !== "",
    order,
    toggleOrder,
    page: Math.min(requestedPage, totalPages),
    setPage,
    pageSize,
    totalPages,
    total,
    rows: result.data?.items ?? [],
    filters,
    data: result.data,
    loading: result.loading,
    error: result.error,
    reload: result.reload,
  };
}
