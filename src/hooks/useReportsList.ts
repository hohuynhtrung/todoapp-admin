import { useState } from "react";
import { reportsApi, type ReportsQuery } from "@/api/endpoints";
import type { ReportCategory, ReportCounts } from "@/types/report";
import { useDebouncedValue } from "./useDebouncedValue";
import { useQuery } from "./useQuery";

const NO_COUNTS: ReportCounts = {
  active: 0,
  open: 0,
  in_review: 0,
  resolved: 0,
  dismissed: 0,
};

export function useReportsList(pageSize: number) {
  const [query, setQueryState] = useState("");
  const [status, setStatusState] = useState<ReportsQuery["status"]>("active");
  const [category, setCategoryState] = useState<ReportCategory | "all">("all");
  const [source, setSourceState] = useState<"all" | "user" | "staff">("all");
  const [sort, setSort] = useState<"newest" | "oldest">("oldest"); // hàng đợi: cũ nhất lên đầu
  const [requestedPage, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query, 300);

  const params: ReportsQuery = {
    q: debouncedQuery.trim(),
    status,
    category: category === "all" ? undefined : category,
    source: source === "all" ? undefined : source,
    sort,
    page: requestedPage,
    pageSize,
  };
  const result = useQuery(`reports:${JSON.stringify(params)}`, () =>
    reportsApi.list(params),
  );

  const total = result.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (result.data && !result.loading && requestedPage > totalPages)
    setPage(totalPages);

  const resetPage = () => setPage(1);
  const setQuery = (v: string) => {
    setQueryState(v);
    resetPage();
  };
  const setStatus = (v: ReportsQuery["status"]) => {
    setStatusState(v);
    resetPage();
  };
  const setCategory = (v: ReportCategory | "all") => {
    setCategoryState(v);
    resetPage();
  };
  const setSource = (v: "all" | "user" | "staff") => {
    setSourceState(v);
    resetPage();
  };
  const clearFilters = () => {
    setQueryState("");
    setCategoryState("all");
    setSourceState("all");
    resetPage();
  };
  const toggleSort = () =>
    setSort((prev) => (prev === "newest" ? "oldest" : "newest"));

  return {
    query,
    status,
    category,
    source,
    setQuery,
    setStatus,
    setCategory,
    setSource,
    clearFilters,
    hasFilters: query !== "" || category !== "all" || source !== "all",
    sort,
    toggleSort,
    page: Math.min(requestedPage, totalPages),
    setPage,
    pageSize,
    totalPages,
    total,
    rows: result.data?.items ?? [],
    counts: result.data?.counts ?? NO_COUNTS,
    data: result.data,
    loading: result.loading,
    error: result.error,
    reload: result.reload,
  };
}
