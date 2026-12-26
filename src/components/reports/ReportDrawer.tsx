import { useState } from "react";
import { getErrorMessage } from "@/api/errors";
import { ApiError } from "@/api/client";
import { reportsApi } from "@/api/endpoints";
import { EyeOffIcon, TrashIcon } from "@/components/icons";
import ModerationHistory from "@/components/content/ModerationHistory";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DetailRow from "@/components/ui/DetailRow";
import Drawer from "@/components/ui/Drawer";
import ErrorState from "@/components/ui/ErrorState";
import LoadingBlock from "@/components/ui/LoadingBlock";
import { CATEGORY_LABEL, CATEGORY_TONE, STATUS_META } from "@/config/reports";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { useQuery } from "@/hooks/useQuery";
import type { ReportOutcome } from "@/types/report";
import { formatDay, formatRelativeTime } from "@/utils/format";
import ResolutionDialog from "./ResolutionDialog";

type Props = {
  id: string | null; // null = đóng
  canModerate: boolean;
  onChanged: () => void; // báo cho trang tải lại danh sách
  onClose: () => void;
};

const sectionTitle =
  "text-[12px] font-semibold uppercase tracking-wide text-muted";
const DONE: Record<ReportOutcome, string> = {
  hide: "Content hidden. The report is closed.",
  delete: "Content deleted. The report is closed.",
  dismiss: "Report dismissed.",
  resolve: "Report marked as resolved.",
};

export default function ReportDrawer({
  id,
  canModerate,
  onChanged,
  onClose,
}: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [version, setVersion] = useState(0);
  const [outcome, setOutcome] = useState<ReportOutcome | null>(null);

  const detail = useQuery(
    `report:${id}:${version}`,
    () => reportsApi.get(id as string),
    id !== null,
  );
  const report = detail.data?.id === id ? detail.data : null;
  const content = report?.content ?? null;

  const changed = () => {
    setVersion((v) => v + 1);
    onChanged();
  };

  const claim = async () => {
    if (!report) return;
    try {
      await reportsApi.claim(report.id);
      toast("You’re reviewing this report.");
      changed();
    } catch (err) {
      toast(getErrorMessage(err), "error");
      changed();
    }
  };

  const resolve = async (note: string) => {
    if (!report || !outcome) return null;
    try {
      await reportsApi.resolve(report.id, outcome, note);
      toast(DONE[outcome]);
      setOutcome(null);
      changed();
      return null;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 409))
        changed(); // danh sách đã cũ
      return getErrorMessage(err);
    }
  };

  const active = report?.status === "open" || report?.status === "in_review";
  const mine = report?.assignee?.id === user?.id;
  const canHide = Boolean(report?.targetExists) && !report?.targetModerated;

  return (
    <Drawer
      open={id !== null}
      onClose={onClose}
      title="Report details"
      footer={
        report && canModerate && active ? (
          <>
            {!mine && !report.assignee && (
              <Button variant="secondary" onClick={() => void claim()}>
                Take it
              </Button>
            )}
            <Button variant="secondary" onClick={() => setOutcome("dismiss")}>
              Dismiss
            </Button>
            <Button variant="secondary" onClick={() => setOutcome("resolve")}>
              Mark resolved
            </Button>
            {report.targetExists && (
              <>
                {canHide && (
                  <Button
                    variant="secondary"
                    icon={<EyeOffIcon width={16} height={16} />}
                    onClick={() => setOutcome("hide")}
                  >
                    Hide content
                  </Button>
                )}
                <Button
                  variant="danger"
                  icon={<TrashIcon width={16} height={16} />}
                  onClick={() => setOutcome("delete")}
                >
                  Delete content
                </Button>
              </>
            )}
          </>
        ) : undefined
      }
    >
      {detail.error && !report ? (
        <ErrorState
          message={getErrorMessage(detail.error)}
          onRetry={detail.reload}
        />
      ) : !report ? (
        <LoadingBlock />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={STATUS_META[report.status].tone}>
              {STATUS_META[report.status].label}
            </Badge>
            <Badge tone={CATEGORY_TONE[report.category]}>
              {CATEGORY_LABEL[report.category]}
            </Badge>
            <Badge tone={report.source === "staff" ? "violet" : "neutral"}>
              {report.source === "staff"
                ? "Flagged by staff"
                : "Reported by a user"}
            </Badge>
          </div>

          <section className="mt-6">
            <h3 className={sectionTitle}>Report</h3>
            <p className="mt-2 whitespace-pre-wrap break-words text-[14px] leading-6 text-slate-700">
              {report.details || (
                <span className="text-muted">No details were given.</span>
              )}
            </p>
            <dl className="mt-2 divide-y divide-line">
              <DetailRow label="Reported by">{report.reporter.name}</DetailRow>
              <DetailRow label="Reported">
                {formatRelativeTime(report.createdAt)}
              </DetailRow>
              <DetailRow label="Reviewer">
                {report.assignee?.name ?? "Nobody yet"}
              </DetailRow>
              {report.relatedCount > 0 && (
                <DetailRow label="Other reports on this item">
                  {report.relatedCount}
                </DetailRow>
              )}
              {report.resolution && (
                <DetailRow label="Outcome">{report.resolution}</DetailRow>
              )}
            </dl>
          </section>

          <section className="mt-6">
            <h3 className={sectionTitle}>Reported {report.kind}</h3>
            {!content ? (
              <p className="mt-2 text-[14px] text-muted">
                This {report.kind} no longer exists. It was “{report.title}”,
                owned by {report.owner.name}.
              </p>
            ) : (
              <div className="mt-2 rounded-lg border border-line p-4">
                <div className="flex items-center gap-2">
                  <Avatar name={content.owner.name} size="sm" />
                  <span className="text-[13px] text-muted">
                    {content.owner.name}
                  </span>
                  {content.moderated && <Badge tone="warning">Hidden</Badge>}
                </div>
                {"description" in content ? (
                  <>
                    <p className="mt-3 break-words text-[15px] font-semibold">
                      {content.title}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-[14px] leading-6 text-slate-700">
                      {content.description || (
                        <span className="text-muted">No description.</span>
                      )}
                    </p>
                    <p className="mt-2 text-[12px] text-muted">
                      {content.project?.name ?? "Inbox"}
                      {content.dueDate
                        ? ` · due ${formatDay(content.dueDate)}`
                        : ""}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-3 break-words text-[15px] font-semibold">
                      {content.name}
                    </p>
                    <p className="mt-1 text-[13px] text-muted">
                      {content.openTasks} open, {content.completedTasks}{" "}
                      completed
                    </p>
                    <ul className="mt-2 space-y-1 text-[14px]">
                      {content.recentTasks.map((t) => (
                        <li
                          key={t.id}
                          className={`break-words ${t.completed ? "text-muted line-through" : ""}`}
                        >
                          {t.title}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </section>

          {content && content.history.length > 0 && (
            <section className="mt-6">
              <h3 className={sectionTitle}>Moderation history</h3>
              <ModerationHistory entries={content.history} />
            </section>
          )}
        </>
      )}

      {outcome && (
        <ResolutionDialog
          outcome={outcome}
          onConfirm={resolve}
          onClose={() => setOutcome(null)}
        />
      )}
    </Drawer>
  );
}
