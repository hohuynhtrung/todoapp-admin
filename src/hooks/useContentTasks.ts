import { useState } from "react";
import { contentApi, type ContentTasksQuery } from "@/api/endpoints";
import { useDebouncedValue } from "./useDebouncedValue";
import { useQuery } from "./useQuery";

type Params = { pageSize: number; owner: string; project: string }; // owner, project lấy từ địa chỉ trang

export function useContentTasks({ pageSize, owner, project }: Params) {
  const [query, setQueryState] = useState("");
  const [status, setStatusState] = useState<"all" | "open" | "completed">(
    "all",
  );
  const [priority, setPriorityState] = useState("all");
  const [moderated, setModeratedState] = useState<"all" | "true" | "false">(
    "all",
  );
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [requestedPage, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query, 300);

  // Đổi người sở hữu hoặc project đang lọc (theo địa chỉ) thì quay về trang 1
  const contextKey = `${owner}|${project}`;
  const [seenContext, setSeenContext] = useState(contextKey);
  if (seenContext !== contextKey) {
    setSeenContext(contextKey);
    setPage(1);
  }

  const params: ContentTasksQuery = {
    q: debouncedQuery.trim(),
    owner: owner || undefined,
    project: project || undefined,
    status: status === "all" ? undefined : status,
    priority: priority === "all" ? undefined : Number(priority),
    moderated: moderated === "all" ? undefined : moderated,
    sort,
    page: requestedPage,
    pageSize,
  };
  const result = useQuery(`content-tasks:${JSON.stringify(params)}`, () =>
    contentApi.tasks(params),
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
  const setStatus = (v: "all" | "open" | "completed") => {
    setStatusState(v);
    resetPage();
  };
  const setPriority = (v: string) => {
    setPriorityState(v);
    resetPage();
  };
  const setModerated = (v: "all" | "true" | "false") => {
    setModeratedState(v);
    resetPage();
  };
  const clearFilters = () => {
    setQueryState("");
    setStatusState("all");
    setPriorityState("all");
    setModeratedState("all");
    resetPage();
  };
  const toggleSort = () =>
    setSort((prev) => (prev === "newest" ? "oldest" : "newest"));

  return {
    query,
    status,
    priority,
    moderated,
    setQuery,
    setStatus,
    setPriority,
    setModerated,
    clearFilters,
    hasFilters:
      query !== "" ||
      status !== "all" ||
      priority !== "all" ||
      moderated !== "all",
    sort,
    toggleSort,
    page: Math.min(requestedPage, totalPages),
    setPage,
    pageSize,
    totalPages,
    total,
    rows: result.data?.items ?? [],
    context: result.data?.context ?? { owner: null, project: null },
    data: result.data,
    loading: result.loading,
    error: result.error,
    reload: result.reload,
  };
}
