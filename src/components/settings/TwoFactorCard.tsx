import { useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useAuth } from "@/contexts/auth-context";
import { useSettings } from "@/contexts/settings-context";
import { useToast } from "@/contexts/toast-context";
import TwoFactorSetupDialog from "./TwoFactorSetupDialog";

export default function TwoFactorCard() {
  const { user, setTwoFactor } = useAuth();
  const { settings } = useSettings();
  const { toast } = useToast();
  const [setupOpen, setSetupOpen] = useState(false);
  const [confirmOff, setConfirmOff] = useState(false);

  if (!user) return null;

  const required = settings.requireTwoFactorForAdmins;

  return (
    <Card
      title="Two-factor authentication"
      description="Add a second step when you sign in, using an authenticator app."
      action={
        user.twoFactor ? (
          <Badge tone="success">Enabled</Badge>
        ) : (
          <Badge tone="warning">Not enabled</Badge>
        )
      }
    >
      {user.twoFactor ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-[14px] text-slate-600">
            Your account is protected with an authenticator app.
            {required &&
              " Your organization requires it, so it can’t be turned off."}
          </p>
          <Button
            variant="secondary"
            disabled={required}
            onClick={() => setConfirmOff(true)}
          >
            Turn off
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-[14px] text-slate-600">
            {required
              ? "Your organization requires two-factor authentication. Turn it on to keep using the admin console."
              : "Protect your account even if your password is stolen."}
          </p>
          <Button onClick={() => setSetupOpen(true)}>Set up</Button>
        </div>
      )}

      {setupOpen && (
        <TwoFactorSetupDialog
          onClose={() => setSetupOpen(false)}
          onVerified={() => {
            setTwoFactor(true);
            setSetupOpen(false);
            toast("Two-factor authentication is on.");
          }}
        />
      )}

      {confirmOff && (
        <ConfirmDialog
          title="Turn off two-factor authentication?"
          confirmLabel="Turn off"
          danger
          onConfirm={() => {
            setTwoFactor(false);
            setConfirmOff(false);
            toast("Two-factor authentication is off.");
          }}
          onClose={() => setConfirmOff(false)}
        >
          Your account will only be protected by your password.
        </ConfirmDialog>
      )}
    </Card>
  );
}
