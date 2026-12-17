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
import { formatRelativeTime } from "@/utils/format";
import ModerationHistory from "./ModerationHistory";

type Props = {
  id: string | null;
  version: number;
  canModerate: boolean;
  onClose: () => void;
  onAction: (
    action: ModerationAction,
    item: { id: string; title: string; moderated: boolean; taskCount: number },
  ) => void;
};

const sectionTitle =
  "text-[12px] font-semibold uppercase tracking-wide text-muted";

export default function ProjectDrawer({
  id,
  version,
  canModerate,
  onClose,
  onAction,
}: Props) {
  const detail = useQuery(
    `content-project:${id}:${version}`,
    () => contentApi.project(id as string),
    id !== null,
  );
  const item = detail.data?.id === id ? detail.data : null;
  const asAction = (p: NonNullable<typeof item>) => ({
    id: p.id,
    title: p.name,
    moderated: p.moderated,
    taskCount: p.taskCount,
  });

  return (
    <Drawer
      open={id !== null}
      onClose={onClose}
      title="Project details"
      footer={
        item && canModerate ? (
          <>
            {item.moderated ? (
              <Button
                variant="secondary"
                icon={<UndoIcon width={16} height={16} />}
                onClick={() => onAction("restore", asAction(item))}
              >
                Restore
              </Button>
            ) : (
              <Button
                variant="secondary"
                icon={<EyeOffIcon width={16} height={16} />}
                onClick={() => onAction("redact", asAction(item))}
              >
                Hide
              </Button>
            )}
            <Button
              variant="danger"
              icon={<TrashIcon width={16} height={16} />}
              onClick={() => onAction("delete", asAction(item))}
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
            {item.name}
          </p>
          {item.moderated && (
            <div className="mt-3">
              <Badge tone="warning">Hidden</Badge>
            </div>
          )}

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
              <DetailRow label="Open tasks">{item.openTasks}</DetailRow>
              <DetailRow label="Completed tasks">
                {item.completedTasks}
              </DetailRow>
              <DetailRow label="Created">
                {formatRelativeTime(item.createdAt)}
              </DetailRow>
            </dl>
          </section>

          {item.recentTasks.length > 0 && (
            <section className="mt-6">
              <h3 className={sectionTitle}>Latest tasks</h3>
              <ul className="mt-2 space-y-1.5 text-[14px]">
                {item.recentTasks.map((t) => (
                  <li
                    key={t.id}
                    className={`break-words ${t.completed ? "text-muted line-through" : ""}`}
                  >
                    {t.title}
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
