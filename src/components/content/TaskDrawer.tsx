import { getErrorMessage } from "@/api/errors";
import { contentApi, type ModerationAction } from "@/api/endpoints";
import { EyeOffIcon, TrashIcon, UndoIcon } from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DetailRow from "@/components/ui/DetailRow";
import Drawer from "@/components/ui/Drawer";
import ErrorState from "@/components/ui/ErrorState";
import LoadingBlock from "@/components/ui/LoadingBlock";
import { useQuery } from "@/hooks/useQuery";
import { formatDay, formatRelativeTime } from "@/utils/format";
import ModerationHistory from "./ModerationHistory";
import PriorityBadge from "./PriorityBadge";

type Props = {
  id: string | null; // null = đóng
  version: number; // tăng lên sau mỗi lần xử lý để tải lại chi tiết
  canModerate: boolean;
  onClose: () => void;
  onAction: (
    action: ModerationAction,
    item: { id: string; title: string; moderated: boolean },
  ) => void;
};

const sectionTitle =
  "text-[12px] font-semibold uppercase tracking-wide text-muted";

export default function TaskDrawer({
  id,
  version,
  canModerate,
  onClose,
  onAction,
}: Props) {
  const detail = useQuery(
    `content-task:${id}:${version}`,
    () => contentApi.task(id as string),
    id !== null,
  );
  // Chỉ nhận dữ liệu đúng của mục đang mở (tránh hiện nhầm mục cũ trong lúc tải mục mới)
  const item = detail.data?.id === id ? detail.data : null;

  return (
    <Drawer
      open={id !== null}
      onClose={onClose}
      title="Task details"
      footer={
        item && canModerate ? (
          <>
            {item.moderated ? (
              <Button
                variant="secondary"
                icon={<UndoIcon width={16} height={16} />}
                onClick={() => onAction("restore", item)}
              >
                Restore
              </Button>
            ) : (
              <Button
                variant="secondary"
                icon={<EyeOffIcon width={16} height={16} />}
                onClick={() => onAction("redact", item)}
              >
                Hide
              </Button>
            )}
            <Button
              variant="danger"
              icon={<TrashIcon width={16} height={16} />}
              onClick={() => onAction("delete", item)}
            >
              Delete
            </Button>
          </>
        ) : undefined
      }
    >
      {detail.error && !item ? (
        <ErrorState
          message={getErrorMessage(detail.error)}
          onRetry={detail.reload}
        />
      ) : !item ? (
        <LoadingBlock />
      ) : (
        <>
          <p className="break-words text-[17px] font-semibold leading-snug">
            {item.title}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {item.completed ? (
              <Badge tone="success">Done</Badge>
            ) : (
              <Badge tone="neutral">Open</Badge>
            )}
            <PriorityBadge priority={item.priority} />
            {item.isSubtask && <Badge tone="info">Sub-task</Badge>}
            {item.moderated && <Badge tone="warning">Hidden</Badge>}
          </div>

          <section className="mt-6">
            <h3 className={sectionTitle}>Description</h3>
            <p className="mt-2 whitespace-pre-wrap break-words text-[14px] leading-6 text-slate-700">
              {item.description || (
                <span className="text-muted">No description.</span>
              )}
            </p>
          </section>

          <section className="mt-6">
            <h3 className={sectionTitle}>Details</h3>
            <dl className="mt-1 divide-y divide-line">
              <DetailRow label="Owner">
                <span className="inline-flex items-center gap-2">
                  <Avatar name={item.owner.name} size="sm" />
                  <span className="text-left leading-tight">
                    {item.owner.name}
                    <span className="block text-[12px] font-normal text-muted">
                      {item.owner.email}
                    </span>
                  </span>
                </span>
              </DetailRow>
              <DetailRow label="Project">
                {item.project?.name ?? "Inbox"}
              </DetailRow>
              <DetailRow label="Due">
                {item.dueDate
                  ? `${formatDay(item.dueDate)}${item.dueTime ? ` ${item.dueTime}` : ""}`
                  : "No date"}
                {item.recurring && " · repeats"}
              </DetailRow>
              <DetailRow label="Labels">
                {item.labels.length > 0 ? (
                  <span className="flex flex-wrap justify-end gap-1.5">
                    {item.labels.map((name) => (
                      <Badge key={name}>{name}</Badge>
                    ))}
                  </span>
                ) : (
                  "None"
                )}
              </DetailRow>
              <DetailRow label="Created">
                {formatRelativeTime(item.createdAt)}
              </DetailRow>
            </dl>
          </section>

          {item.subtasks.length > 0 && (
            <section className="mt-6">
              <h3 className={sectionTitle}>
                Sub-tasks ({item.subtasks.length})
              </h3>
              <ul className="mt-2 space-y-1.5 text-[14px]">
                {item.subtasks.map((s) => (
                  <li
                    key={s.id}
                    className={`break-words ${s.completed ? "text-muted line-through" : ""}`}
                  >
                    {s.title}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-6">
            <h3 className={sectionTitle}>Moderation history</h3>
            <ModerationHistory entries={item.history} />
          </section>
        </>
      )}
    </Drawer>
  );
}
