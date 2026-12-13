import { getErrorMessage } from "@/api/errors";
import { auditApi } from "@/api/endpoints";
import { ClipboardListIcon, DownloadIcon } from "@/components/icons";
import AuditDrawer from "@/components/audit/AuditDrawer";
import AuditTable from "@/components/audit/AuditTable";
import AuditToolbar from "@/components/audit/AuditToolbar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingBlock from "@/components/ui/LoadingBlock";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { useAuth } from "@/contexts/auth-context";
import { usePreferences } from "@/contexts/preferences-context";
import { useToast } from "@/contexts/toast-context";
import { useAuditList } from "@/hooks/useAuditList";
import { useQuery } from "@/hooks/useQuery";
import { useState } from "react";
import { plural } from "@/utils/format";

export default function AuditLogsPage() {
  const { toast } = useToast();
  const { can } = useAuth();
  const { preferences } = usePreferences();
  const list = useAuditList(preferences.pageSize);
  const actors = useQuery("audit-actors", () => auditApi.actors());
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = list.rows.find((e) => e.id === selectedId) ?? null;

  // Server xuất đúng các sự kiện đang lọc (mọi trang, tối đa 10.000 dòng)
  const handleExport = async () => {
    try {
      await auditApi.exportCsv(list.filters);
      toast(`Exported ${plural(list.total, "event")}.`);
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
  };

  return (
    <>
      <PageHeader
        title="Audit logs"
        description="Track who changed what, and when."
        actions={
          can("audit:export") ? (
            <Button
              variant="secondary"
              icon={<DownloadIcon width={18} height={18} />}
              disabled={list.total === 0}
              onClick={() => void handleExport()}
            >
              Export CSV
            </Button>
          ) : undefined
        }
      />

      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
        <div className="border-b border-line p-4">
          <AuditToolbar
            query={list.query}
            onQueryChange={list.setQuery}
            category={list.category}
            onCategoryChange={list.setCategory}
            actor={list.actor}
            actors={actors.data ?? []}
            onActorChange={list.setActor}
            from={list.from}
            onFromChange={list.setFrom}
            to={list.to}
            onToChange={list.setTo}
            hasFilters={list.hasFilters}
            onClear={list.clearFilters}
          />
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
            icon={ClipboardListIcon}
            title="No events found"
            description={
              list.hasFilters
                ? "Try different filters or a wider date range."
                : "Nothing has been recorded yet."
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
            className={
              list.loading
                ? "opacity-60 transition-opacity"
                : "transition-opacity"
            }
          >
            <AuditTable
              rows={list.rows}
              order={list.order}
              onToggleOrder={list.toggleOrder}
              onOpen={(event) => setSelectedId(event.id)}
            />
          </div>
        )}

        <Pagination
          page={list.page}
          pageSize={list.pageSize}
          total={list.total}
          onPageChange={list.setPage}
        />
      </div>

      <AuditDrawer event={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}
