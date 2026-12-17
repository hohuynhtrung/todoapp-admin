import { useState } from "react";
import { contentApi, type ContentProjectsQuery } from "@/api/endpoints";
import { useDebouncedValue } from "./useDebouncedValue";
import { useQuery } from "./useQuery";

type Params = { pageSize: number; owner: string };

export function useContentProjects({ pageSize, owner }: Params) {
  const [query, setQueryState] = useState("");
  const [moderated, setModeratedState] = useState<"all" | "true" | "false">(
    "all",
  );
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [requestedPage, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query, 300);

  const [seenOwner, setSeenOwner] = useState(owner);
  if (seenOwner !== owner) {
    setSeenOwner(owner);
    setPage(1);
  }

  const params: ContentProjectsQuery = {
    q: debouncedQuery.trim(),
    owner: owner || undefined,
    moderated: moderated === "all" ? undefined : moderated,
    sort,
    page: requestedPage,
    pageSize,
  };
  const result = useQuery(`content-projects:${JSON.stringify(params)}`, () =>
    contentApi.projects(params),
  );

  const total = result.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (result.data && !result.loading && requestedPage > totalPages)
    setPage(totalPages);

  const setQuery = (v: string) => {
    setQueryState(v);
    setPage(1);
  };
  const setModerated = (v: "all" | "true" | "false") => {
    setModeratedState(v);
    setPage(1);
  };
  const clearFilters = () => {
    setQueryState("");
    setModeratedState("all");
    setPage(1);
  };
  const toggleSort = () =>
    setSort((prev) => (prev === "newest" ? "oldest" : "newest"));

  return {
    query,
    moderated,
    setQuery,
    setModerated,
    clearFilters,
    hasFilters: query !== "" || moderated !== "all",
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
