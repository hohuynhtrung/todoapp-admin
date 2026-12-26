import { useState } from "react";
import { getErrorMessage } from "@/api/errors";
import type { ModerationAction } from "@/api/endpoints";
import {
  EyeIcon,
  EyeOffIcon,
  FileTextIcon,
  TrashIcon,
  UndoIcon,
} from "@/components/icons";
import ActionMenu, { type MenuItem } from "@/components/ui/ActionMenu";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import FilterChip from "@/components/ui/FilterChip";
import LoadingBlock from "@/components/ui/LoadingBlock";
import Pagination from "@/components/ui/Pagination";
import SelectField from "@/components/ui/SelectField";
import { useAuth } from "@/contexts/auth-context";
import { usePreferences } from "@/contexts/preferences-context";
import { useToast } from "@/contexts/toast-context";
import { useContentTasks } from "@/hooks/useContentTasks";
import { useModeration } from "@/hooks/useModeration";
import { SearchIcon } from "@/components/icons";
import { formatDay, formatRelativeTime } from "@/utils/format";
import ModerationDialog from "./ModerationDialog";
import PriorityBadge from "./PriorityBadge";
import TaskDrawer from "./TaskDrawer";
import FlagDialog from "@/components/reports/FlagDialog";
import { FlagIcon } from "@/components/icons";

type Props = {
  owner: string;
  project: string;
  onClearOwner: () => void;
  onClearProject: () => void;
};
type Target = { id: string; title: string; moderated: boolean };
type Dialog = { action: ModerationAction; id: string; label: string };

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "completed", label: "Completed" },
] as const;
const PRIORITY_OPTIONS = [
  { value: "all", label: "All priorities" },
  { value: "1", label: "P1" },
  { value: "2", label: "P2" },
  { value: "3", label: "P3" },
  { value: "4", label: "P4" },
];
const MODERATED_OPTIONS = [
  { value: "all", label: "Hidden or not" },
  { value: "true", label: "Hidden only" },
  { value: "false", label: "Not hidden" },
] as const;

const th =
  "px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wide text-muted";

export default function TasksPanel({
  owner,
  project,
  onClearOwner,
  onClearProject,
}: Props) {
  const { toast } = useToast();
  const { can } = useAuth();
  const { preferences } = usePreferences();
  const canModerate = can("content:moderate");

  const list = useContentTasks({
    pageSize: preferences.pageSize,
    owner,
    project,
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [flag, setFlag] = useState<{ id: string; label: string } | null>(null);

  const refresh = () => {
    list.reload();
    setVersion((v) => v + 1);
  };
  const moderate = useModeration("tasks", refresh);

  const askAction = (action: ModerationAction, item: Target) =>
    setDialog({ action, id: item.id, label: item.title });

  const menuFor = (item: Target): MenuItem[] => {
    const icon = { width: 18, height: 18, className: "text-muted" };
    const items: MenuItem[] = [
      {
        label: "View details",
        icon: <EyeIcon {...icon} />,
        onClick: () => setOpenId(item.id),
      },
      {
        label: "Flag for review",
        icon: <FlagIcon {...icon} />,
        onClick: () => setFlag({ id: item.id, label: item.title }),
      },
    ];
    if (canModerate) {
      items.push(
        item.moderated
          ? {
              label: "Restore",
              icon: <UndoIcon {...icon} />,
              onClick: () => askAction("restore", item),
            }
          : {
              label: "Hide",
              icon: <EyeOffIcon {...icon} />,
              onClick: () => askAction("redact", item),
            },
        {
          label: "Delete",
          icon: <TrashIcon width={18} height={18} />,
          tone: "danger",
          onClick: () => askAction("delete", item),
        },
      );
    }
    return items;
  };

  const handleReason = async (reason: string) => {
    if (!dialog) return null;
    const error = await moderate(dialog.action, dialog.id, reason);
    if (!error) {
      if (dialog.action === "delete") setOpenId(null);
      setDialog(null);
    }
    return error;
  };

  const handleRestore = async () => {
    if (!dialog) return;
    const current = dialog;
    setDialog(null);
    const error = await moderate("restore", current.id);
    if (error) toast(error, "error");
  };

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
        <div className="space-y-3 border-b border-line p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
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
                placeholder="Search title or description..."
                aria-label="Search tasks"
                className="h-10 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-[14px] outline-none placeholder:text-muted focus:border-brand-500"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <SelectField
                label="Status"
                value={list.status}
                onChange={list.setStatus}
                options={[...STATUS_OPTIONS]}
                className="w-40"
              />
              <SelectField
                label="Priority"
                value={list.priority}
                onChange={list.setPriority}
                options={PRIORITY_OPTIONS}
                className="w-36"
              />
              <SelectField
                label="Hidden"
                value={list.moderated}
                onChange={list.setModerated}
                options={[...MODERATED_OPTIONS]}
                className="w-40"
              />
            </div>
          </div>

          {(list.context.owner || list.context.project || list.hasFilters) && (
            <div className="flex flex-wrap items-center gap-2">
              {list.context.owner && (
                <FilterChip
                  label={`Owner: ${list.context.owner.name}`}
                  onClear={onClearOwner}
                />
              )}
              {list.context.project && (
                <FilterChip
                  label={`Project: ${list.context.project.name}`}
                  onClear={onClearProject}
                />
              )}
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
          )}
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
            icon={FileTextIcon}
            title="No tasks found"
            description="Try a different search or clear the filters."
          />
        ) : (
          <div
            className={`overflow-x-auto ${list.loading ? "opacity-60" : ""} transition-opacity`}
          >
            <table className="w-full min-w-205 border-collapse text-[14px]">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className={th}>
                    Task
                  </th>
                  <th scope="col" className={th}>
                    Owner
                  </th>
                  <th scope="col" className={th}>
                    Project
                  </th>
                  <th scope="col" className={th}>
                    Status
                  </th>
                  <th scope="col" className={`${th} hidden lg:table-cell`}>
                    Due
                  </th>
                  <th
                    scope="col"
                    aria-sort={
                      list.sort === "newest" ? "descending" : "ascending"
                    }
                    className={`${th} hidden md:table-cell`}
                  >
                    <button
                      type="button"
                      onClick={list.toggleSort}
                      className="uppercase tracking-wide hover:text-ink"
                    >
                      Created {list.sort === "newest" ? "↓" : "↑"}
                    </button>
                  </th>
                  <th scope="col" className="w-12 px-4 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.rows.map((t) => (
                  <tr
                    key={t.id}
                    className="border-t border-line transition-colors hover:bg-slate-50"
                  >
                    <td className="max-w-75 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setOpenId(t.id)}
                        className="block w-full text-left"
                      >
                        <span className="block truncate font-medium hover:underline">
                          {t.title}
                        </span>
                        {t.isSubtask && (
                          <span className="text-[12px] text-muted">
                            Sub-task
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex max-w-50 items-center gap-2.5">
                        <Avatar name={t.owner.name} size="sm" />
                        <span className="truncate">{t.owner.name}</span>
                      </span>
                    </td>
                    <td className="max-w-40 px-4 py-3">
                      <span className="block truncate text-slate-700">
                        {t.project?.name ?? "Inbox"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex flex-wrap items-center gap-1.5">
                        {t.completed ? (
                          <Badge tone="success">Done</Badge>
                        ) : (
                          <Badge tone="neutral">Open</Badge>
                        )}
                        <PriorityBadge priority={t.priority} />
                        {t.moderated && <Badge tone="warning">Hidden</Badge>}
                      </span>
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-muted lg:table-cell">
                      {t.dueDate ? formatDay(t.dueDate) : "—"}
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-muted md:table-cell">
                      {formatRelativeTime(t.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ActionMenu
                        items={menuFor(t)}
                        label={`Actions for ${t.title}`}
                      />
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

      <TaskDrawer
        id={openId}
        version={version}
        canModerate={canModerate}
        onClose={() => setOpenId(null)}
        onAction={askAction}
      />

      {dialog && dialog.action !== "restore" && (
        <ModerationDialog
          action={dialog.action}
          kind="task"
          label={dialog.label}
          warning="Its sub-tasks are deleted too."
          onConfirm={handleReason}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.action === "restore" && (
        <ConfirmDialog
          title="Restore this task?"
          confirmLabel="Restore"
          onConfirm={() => void handleRestore()}
          onClose={() => setDialog(null)}
        >
          The original title and description of{" "}
          <strong className="text-ink">{dialog.label}</strong> come back, and
          the owner is notified.
        </ConfirmDialog>
      )}

      {flag && (
        <FlagDialog
          kind="task"
          id={flag.id}
          label={flag.label}
          onClose={() => setFlag(null)}
        />
      )}

      {flag && (
        <FlagDialog
          kind="project"
          id={flag.id}
          label={flag.label}
          onClose={() => setFlag(null)}
        />
      )}
    </>
  );
}
