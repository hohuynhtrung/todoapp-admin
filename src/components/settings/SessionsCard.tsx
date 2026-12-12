import { useState } from "react";
import { MonitorIcon, PhoneIcon } from "@/components/icons";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { formatRelativeTime, plural } from "@/utils/format";

const isPhone = (device: string) => /iphone|android/i.test(device);

export default function SessionsCard() {
  const { sessions, revokeSession, revokeOtherSessions } = useAuth();
  const { toast } = useToast();
  const [confirmAll, setConfirmAll] = useState(false);

  const others = sessions.filter((s) => !s.current);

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
      <ul className="-my-3 divide-y divide-line">
        {sessions.map((session) => {
          const Icon = isPhone(session.device) ? PhoneIcon : MonitorIcon;
          return (
            <li key={session.id} className="flex items-center gap-3 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Icon width={20} height={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[14px] font-medium">
                  {session.device}
                  {session.current && <Badge tone="success">This device</Badge>}
                </p>
                <p className="text-[13px] text-muted">
                  {session.location} · {session.ip} ·{" "}
                  {session.current
                    ? "Active now"
                    : formatRelativeTime(session.lastActiveAt)}
                </p>
              </div>
              {!session.current && (
                <button
                  type="button"
                  onClick={() => {
                    revokeSession(session.id);
                    toast(`Signed out of ${session.device}.`);
                  }}
                  className="shrink-0 text-[13px] font-medium text-brand-600 hover:underline"
                >
                  Sign out
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {confirmAll && (
        <ConfirmDialog
          title="Sign out other devices?"
          confirmLabel="Sign out"
          danger
          onConfirm={() => {
            revokeOtherSessions();
            setConfirmAll(false);
            toast(`Signed out of ${plural(others.length, "device")}.`);
          }}
          onClose={() => setConfirmAll(false)}
        >
          {plural(others.length, "other device")} will be signed out. You stay
          signed in here.
        </ConfirmDialog>
      )}
    </Card>
  );
}
