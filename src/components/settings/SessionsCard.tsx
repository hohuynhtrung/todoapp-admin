import { useState } from "react";
import { getErrorMessage } from "@/api/errors";
import { meApi } from "@/api/endpoints";
import { MonitorIcon, PhoneIcon } from "@/components/icons";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import LoadingBlock from "@/components/ui/LoadingBlock";
import { useToast } from "@/contexts/toast-context";
import { useQuery } from "@/hooks/useQuery";
import { formatRelativeTime, plural } from "@/utils/format";

const isPhone = (device: string) => /iphone|ipad|android/i.test(device);

export default function SessionsCard() {
  const { toast } = useToast();
  const sessions = useQuery("my-sessions", () => meApi.sessions());
  const [confirmAll, setConfirmAll] = useState(false);

  const list = sessions.data ?? [];
  const others = list.filter((s) => !s.current);

  const revoke = async (id: string, device: string) => {
    try {
      await meApi.revokeSession(id);
      sessions.reload();
      toast(`Signed out of ${device}.`);
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
  };

  const revokeAll = async () => {
    setConfirmAll(false);
    try {
      const { revoked } = await meApi.revokeOtherSessions();
      sessions.reload();
      toast(`Signed out of ${plural(revoked, "device")}.`);
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
  };

  return (
    <Card
      title="Sessions"
      description="Devices where you’re signed in."
      action={
        <Button
          variant="secondary"
          disabled={others.length === 0}
          onClick={() => setConfirmAll(true)}
        >
          Sign out other devices
        </Button>
      }
    >
      {sessions.error ? (
        <p role="alert" className="text-[14px] text-rose-600">
          {getErrorMessage(sessions.error)}
        </p>
      ) : sessions.data === null ? (
        <LoadingBlock />
      ) : (
        <ul className="-my-3 divide-y divide-line">
          {list.map((session) => {
            const Icon = isPhone(session.device) ? PhoneIcon : MonitorIcon;
            return (
              <li key={session.id} className="flex items-center gap-3 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Icon width={20} height={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[14px] font-medium">
                    {session.device}
                    {session.current && (
                      <Badge tone="success">This device</Badge>
                    )}
                  </p>
                  <p className="text-[13px] text-muted">
                    {session.location ? `${session.location} · ` : ""}
                    {session.ip} ·{" "}
                    {session.current
                      ? "Active now"
                      : formatRelativeTime(session.lastActiveAt)}
                  </p>
                </div>
                {!session.current && (
                  <button
                    type="button"
                    onClick={() => void revoke(session.id, session.device)}
                    className="shrink-0 text-[13px] font-medium text-brand-600 hover:underline"
                  >
                    Sign out
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {confirmAll && (
        <ConfirmDialog
          title="Sign out other devices?"
          confirmLabel="Sign out"
          danger
          onConfirm={() => void revokeAll()}
          onClose={() => setConfirmAll(false)}
        >
          {plural(others.length, "other device")} will be signed out. You stay
          signed in here.
        </ConfirmDialog>
      )}
    </Card>
  );
}
