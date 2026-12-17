import { useState } from "react";
import { getErrorMessage } from "@/api/errors";
import type { ModerationAction } from "@/api/endpoints";
import {
  EyeIcon,
  EyeOffIcon,
  FileTextIcon,
  SearchIcon,
  TrashIcon,
  UndoIcon,
} from "@/components/icons";
import ActionMenu, { type MenuItem } from "@/components/ui/ActionMenu";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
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
import { useContentProjects } from "@/hooks/useContentProjects";
import { useModeration } from "@/hooks/useModeration";
import { plural, formatRelativeTime } from "@/utils/format";
import ModerationDialog from "./ModerationDialog";
import ProjectDrawer from "./ProjectDrawer";

type Props = {
  owner: string;
  onClearOwner: () => void;
  onViewTasks: (projectId: string) => void;
};
type Target = {
  id: string;
  title: string;
  moderated: boolean;
  taskCount: number;
};
type Dialog = {
  action: ModerationAction;
  id: string;
  label: string;
  taskCount: number;
};

const MODERATED_OPTIONS = [
  { value: "all", label: "Hidden or not" },
  { value: "true", label: "Hidden only" },
  { value: "false", label: "Not hidden" },
] as const;

const th =
  "px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wide text-muted";

export default function ProjectsPanel({
  owner,
  onClearOwner,
  onViewTasks,
}: Props) {
  const { toast } = useToast();
  const { can } = useAuth();
  const { preferences } = usePreferences();
  const canModerate = can("content:moderate");

  const list = useContentProjects({ pageSize: preferences.pageSize, owner });
  const [openId, setOpenId] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [dialog, setDialog] = useState<Dialog | null>(null);

  const refresh = () => {
    list.reload();
    setVersion((v) => v + 1);
  };
  const moderate = useModeration("projects", refresh);

  const askAction = (action: ModerationAction, item: Target) =>
    setDialog({
      action,
      id: item.id,
      label: item.title,
      taskCount: item.taskCount,
    });

  const menuFor = (p: {
    id: string;
    name: string;
    moderated: boolean;
    taskCount: number;
  }): MenuItem[] => {
    const icon = { width: 18, height: 18, className: "text-muted" };
    const target: Target = {
      id: p.id,
      title: p.name,
      moderated: p.moderated,
      taskCount: p.taskCount,
    };
    const items: MenuItem[] = [
      {
        label: "View details",
        icon: <EyeIcon {...icon} />,
        onClick: () => setOpenId(p.id),
      },
      {
        label: "View tasks",
        icon: <FileTextIcon {...icon} />,
        onClick: () => onViewTasks(p.id),
      },
    ];
    if (canModerate) {
      items.push(
        p.moderated
          ? {
              label: "Restore",
              icon: <UndoIcon {...icon} />,
              onClick: () => askAction("restore", target),
            }
          : {
              label: "Hide",
              icon: <EyeOffIcon {...icon} />,
              onClick: () => askAction("redact", target),
            },
        {
          label: "Delete",
          icon: <TrashIcon width={18} height={18} />,
          tone: "danger",
          onClick: () => askAction("delete", target),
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
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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
                placeholder="Search project name..."
                aria-label="Search projects"
                className="h-10 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-[14px] outline-none placeholder:text-muted focus:border-brand-500"
              />
            </div>
            <SelectField
              label="Hidden"
              value={list.moderated}
              onChange={list.setModerated}
              options={[...MODERATED_OPTIONS]}
              className="w-40"
            />
          </div>

          {(list.context.owner || list.hasFilters) && (
            <div className="flex flex-wrap items-center gap-2">
              {list.context.owner && (
                <FilterChip
                  label={`Owner: ${list.context.owner.name}`}
                  onClear={onClearOwner}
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
            title="No projects found"
            description="Try a different search or clear the filters."
          />
        ) : (
          <div
            className={`overflow-x-auto ${list.loading ? "opacity-60" : ""} transition-opacity`}
          >
            <table className="w-full min-w-170 border-collapse text-[14px]">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className={th}>
                    Project
                  </th>
                  <th scope="col" className={th}>
                    Owner
                  </th>
                  <th scope="col" className={th}>
                    Tasks
                  </th>
                  <th scope="col" className={th}>
                    Status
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
                {list.rows.map((p) => (
                  <tr
                    key={p.id}
                    className="border-t border-line transition-colors hover:bg-slate-50"
                  >
                    <td className="max-w-70 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setOpenId(p.id)}
                        className="block w-full truncate text-left font-medium hover:underline"
                      >
                        {p.name}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex max-w-50 items-center gap-2.5">
                        <Avatar name={p.owner.name} size="sm" />
                        <span className="truncate">{p.owner.name}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{p.taskCount}</td>
                    <td className="px-4 py-3">
                      {p.moderated ? (
                        <Badge tone="warning">Hidden</Badge>
                      ) : (
                        <Badge tone="neutral">Visible</Badge>
                      )}
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-muted md:table-cell">
                      {formatRelativeTime(p.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ActionMenu
                        items={menuFor(p)}
                        label={`Actions for ${p.name}`}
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

      <ProjectDrawer
        id={openId}
        version={version}
        canModerate={canModerate}
        onClose={() => setOpenId(null)}
        onAction={askAction}
      />

      {dialog && dialog.action !== "restore" && (
        <ModerationDialog
          action={dialog.action}
          kind="project"
          label={dialog.label}
          warning={
            dialog.taskCount > 0
              ? `This also deletes ${plural(dialog.taskCount, "task")} in it.`
              : undefined
          }
          onConfirm={handleReason}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.action === "restore" && (
        <ConfirmDialog
          title="Restore this project?"
          confirmLabel="Restore"
          onConfirm={() => void handleRestore()}
          onClose={() => setDialog(null)}
        >
          The original name comes back, and the owner is notified.
        </ConfirmDialog>
      )}
    </>
  );
}
