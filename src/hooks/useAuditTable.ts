import { useMemo, useState } from "react";
import type { AuditCategory, AuditEvent } from "@/types/audit";
import { filterEvents, sortEvents, type AuditOrder } from "@/utils/audit";

export function useAuditTable(events: AuditEvent[], pageSize = 10) {
  const [query, setQueryState] = useState("");
  const [category, setCategoryState] = useState<AuditCategory | "all">("all");
  const [actor, setActorState] = useState("all");
  const [from, setFromState] = useState("");
  const [to, setToState] = useState("");
  const [order, setOrder] = useState<AuditOrder>("newest");
  const [requestedPage, setPage] = useState(1);

  const filtered = useMemo(
    () =>
      sortEvents(
        filterEvents(events, { query, category, actor, from, to }),
        order,
      ),
    [events, query, category, actor, from, to, order],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Đổi bộ lọc thì quay về trang 1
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
    page,
    setPage,
    pageSize,
    totalPages,
    total: filtered.length,
    rows,
    filtered, // toàn bộ sự kiện đang lọc (dùng cho Export CSV)
  };
}
