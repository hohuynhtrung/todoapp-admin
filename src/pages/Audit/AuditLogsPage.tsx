import { useMemo, useState } from "react";
import { ClipboardListIcon, DownloadIcon } from "@/components/icons";
import AuditDrawer from "@/components/audit/AuditDrawer";
import AuditTable from "@/components/audit/AuditTable";
import AuditToolbar from "@/components/audit/AuditToolbar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { useAudit } from "@/contexts/audit-context";
import { useToast } from "@/contexts/toast-context";
import { useAuditTable } from "@/hooks/useAuditTable";
import { eventsToCsv } from "@/utils/audit";
import { downloadTextFile } from "@/utils/csv";
import { plural } from "@/utils/format";
import { useAuth } from "@/contexts/auth-context";
import { usePreferences } from "@/contexts/preferences-context";

export default function AuditLogsPage() {
  const { toast } = useToast();
  const { events } = useAudit();
  const { preferences } = usePreferences();
  const table = useAuditTable(events, preferences.pageSize);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { can } = useAuth();

  const actors = useMemo(
    () =>
      [...new Set(events.map((e) => e.actor.name))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [events],
  );
  const selected = events.find((e) => e.id === selectedId) ?? null;

  // Xuất đúng các sự kiện đang lọc (mọi trang), không chỉ trang đang xem
  const handleExport = () => {
    const today = new Date().toISOString().slice(0, 10);
    downloadTextFile(`audit-logs-${today}.csv`, eventsToCsv(table.filtered));
    toast(`Exported ${plural(table.filtered.length, "event")}.`);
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
              disabled={table.total === 0}
              onClick={handleExport}
            >
              Export CSV
            </Button>
          ) : undefined
        }
      />

      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
        <div className="border-b border-line p-4">
          <AuditToolbar
            query={table.query}
            onQueryChange={table.setQuery}
            category={table.category}
            onCategoryChange={table.setCategory}
            actor={table.actor}
            actors={actors}
            onActorChange={table.setActor}
            from={table.from}
            onFromChange={table.setFrom}
            to={table.to}
            onToChange={table.setTo}
            hasFilters={table.hasFilters}
            onClear={table.clearFilters}
          />
        </div>

        {table.total === 0 ? (
          <EmptyState
            icon={ClipboardListIcon}
            title="No events found"
            description={
              table.hasFilters
                ? "Try different filters or a wider date range."
                : "Nothing has been recorded yet."
            }
            action={
              table.hasFilters && (
                <Button variant="secondary" onClick={table.clearFilters}>
                  Clear filters
                </Button>
              )
            }
          />
        ) : (
          <AuditTable
            rows={table.rows}
            order={table.order}
            onToggleOrder={table.toggleOrder}
            onOpen={(event) => setSelectedId(event.id)}
          />
        )}

        <Pagination
          page={table.page}
          pageSize={table.pageSize}
          total={table.total}
          onPageChange={table.setPage}
        />
      </div>

      <AuditDrawer event={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}
