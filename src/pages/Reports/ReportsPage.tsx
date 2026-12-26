import { useState } from "react";
import { getErrorMessage } from "@/api/errors";
import { FlagIcon, SearchIcon } from "@/components/icons";
import ReportDrawer from "@/components/reports/ReportDrawer";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingBlock from "@/components/ui/LoadingBlock";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import SelectField from "@/components/ui/SelectField";
import Tabs from "@/components/ui/Tabs";
import {
  CATEGORY_LABEL,
  CATEGORY_OPTIONS,
  CATEGORY_TONE,
  STATUS_META,
} from "@/config/reports";
import { useAuth } from "@/contexts/auth-context";
import { usePreferences } from "@/contexts/preferences-context";
import { useReportsList } from "@/hooks/useReportsList";
import type { ReportsQuery } from "@/api/endpoints";
import { formatRelativeTime } from "@/utils/format";

const th =
  "px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wide text-muted";

export default function ReportsPage() {
  const { can } = useAuth();
  const { preferences } = usePreferences();
  const list = useReportsList(preferences.pageSize);
  const [openId, setOpenId] = useState<string | null>(null);

  const tabs: { id: ReportsQuery["status"]; label: string }[] = [
    { id: "active", label: `Active (${list.counts.active})` },
    { id: "resolved", label: `Resolved (${list.counts.resolved})` },
    { id: "dismissed", label: `Dismissed (${list.counts.dismissed})` },
    { id: "all", label: "All" },
  ];

  return (
    <>
      <PageHeader
        title="Reports"
        description="Content that people reported or staff flagged for review."
      />

      <Tabs
        label="Report status"
        tabs={tabs}
        value={list.status}
        onChange={list.setStatus}
      />

      <div className="mt-6 overflow-hidden rounded-xl border border-line bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <SearchIcon
              width={18}
              height={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={list.query}
              onChange={(e) => list.setQuery(e.target.value)}
              placeholder="Search item, owner, reporter or details..."
              aria-label="Search reports"
              className="h-10 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-[14px] outline-none placeholder:text-muted focus:border-brand-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SelectField
              label="Reason"
              value={list.category}
              onChange={list.setCategory}
              options={[
                { value: "all", label: "All reasons" },
                ...CATEGORY_OPTIONS,
              ]}
              className="w-48"
            />
            <SelectField
              label="Source"
              value={list.source}
              onChange={list.setSource}
              options={[
                { value: "all", label: "All sources" },
                { value: "user", label: "Users" },
                { value: "staff", label: "Staff" },
              ]}
              className="w-40"
            />
            {list.hasFilters && (
              <button
                type="button"
                onClick={list.clearFilters}
                className="text-[13px] font-medium text-brand-600 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {list.error ? (
          <ErrorState
            message={getErrorMessage(list.error)}
            onRetry={list.reload}
          />
        ) : list.data === null ? (
          <LoadingBlock />
        ) : list.total === 0 ? (
          <EmptyState
            icon={FlagIcon}
            title="No reports here"
            description={
              list.status === "active" && !list.hasFilters
                ? "Nothing is waiting for review."
                : "Try different filters."
            }
            action={
              list.hasFilters && (
                <Button variant="secondary" onClick={list.clearFilters}>
                  Clear filters
                </Button>
              )
            }
          />
        ) : (
          <div
            className={`overflow-x-auto ${list.loading ? "opacity-60" : ""} transition-opacity`}
          >
            <table className="w-full min-w-205 border-collapse text-[14px]">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className={th}>
                    Reported item
                  </th>
                  <th scope="col" className={th}>
                    Reason
                  </th>
                  <th scope="col" className={th}>
                    Reported by
                  </th>
                  <th scope="col" className={th}>
                    Status
                  </th>
                  <th
                    scope="col"
                    aria-sort={
                      list.sort === "newest" ? "descending" : "ascending"
                    }
                    className={th}
                  >
                    <button
                      type="button"
                      onClick={list.toggleSort}
                      className="uppercase tracking-wide hover:text-ink"
                    >
                      Reported {list.sort === "newest" ? "↓" : "↑"}
                    </button>
                  </th>
                  <th scope="col" className={`${th} hidden lg:table-cell`}>
                    Reviewer
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.rows.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setOpenId(r.id)}
                    className="cursor-pointer border-t border-line transition-colors hover:bg-slate-50"
                  >
                    <td className="max-w-75 px-4 py-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenId(r.id);
                        }}
                        className="block w-full text-left"
                      >
                        <span className="block truncate font-medium hover:underline">
                          {r.title}
                        </span>
                        <span className="text-[12px] text-muted">
                          {r.kind === "task" ? "Task" : "Project"} of{" "}
                          {r.owner.name}
                          {!r.targetExists && " · deleted"}
                          {r.targetExists && r.targetModerated && " · hidden"}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={CATEGORY_TONE[r.category]}>
                        {CATEGORY_LABEL[r.category]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex max-w-45 items-center gap-2.5">
                        <Avatar name={r.reporter.name} size="sm" />
                        <span className="min-w-0 leading-tight">
                          <span className="block truncate">
                            {r.reporter.name}
                          </span>
                          {r.source === "staff" && (
                            <span className="text-[12px] text-muted">
                              Staff
                            </span>
                          )}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={STATUS_META[r.status].tone}>
                        {STATUS_META[r.status].label}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">
                      {formatRelativeTime(r.createdAt)}
                    </td>
                    <td className="hidden px-4 py-3 text-muted lg:table-cell">
                      {r.assignee?.name ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={list.page}
          pageSize={list.pageSize}
          total={list.total}
          onPageChange={list.setPage}
        />
      </div>

      <ReportDrawer
        id={openId}
        canModerate={can("content:moderate")}
        onChanged={list.reload}
        onClose={() => setOpenId(null)}
      />
    </>
  );
}
