import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SelectField from "@/components/ui/SelectField";
import Switch from "@/components/ui/Switch";
import {
  FAILED_SIGN_IN_OPTIONS,
  PASSWORD_LENGTH_OPTIONS,
  SESSION_TIMEOUT_OPTIONS,
} from "@/config/settings";
import { useAuth } from "@/contexts/auth-context";
import { useSettings } from "@/contexts/settings-context";
import { useToast } from "@/contexts/toast-context";
import type { SystemSettings } from "@/types/settings";
import SettingRow from "./SettingRow";
import { getErrorMessage } from "@/api/errors";

export default function SystemTab() {
  const { can } = useAuth();
  const { settings, updateSettings } = useSettings();
  const { toast } = useToast();
  const canManage = can("settings:manage");
  const [draft, setDraft] = useState<SystemSettings>(settings);

  const dirty = (Object.keys(draft) as (keyof SystemSettings)[]).some(
    (k) => draft[k] !== settings[k],
  );

  function set<K extends keyof SystemSettings>(
    key: K,
    value: SystemSettings[K],
  ) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  const handleSave = async () => {
    const patch: Partial<SystemSettings> = {};
    for (const key of Object.keys(draft) as (keyof SystemSettings)[]) {
      if (draft[key] !== settings[key])
        (patch as Record<string, number | boolean>)[key] = draft[key];
    }
    try {
      await updateSettings(patch);
      toast("Settings saved.");
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
  };

  return (
    <>
      {!canManage && (
        <p className="rounded-lg border border-line bg-white px-4 py-3 text-[13px] text-muted">
          You can view these settings, but only people with the{" "}
          <strong className="text-ink">Manage settings</strong> permission can
          change them.
        </p>
      )}

      <Card title="Password policy" description="Rules for new passwords.">
        <div className="divide-y divide-line">
          <SettingRow title="Minimum length">
            <SelectField
              label="Minimum password length"
              value={String(draft.passwordMinLength)}
              onChange={(v) => set("passwordMinLength", Number(v))}
              options={PASSWORD_LENGTH_OPTIONS}
              disabled={!canManage}
              className="w-40"
            />
          </SettingRow>
          <SettingRow title="Require a number">
            <Switch
              label="Require a number"
              checked={draft.passwordRequireNumber}
              onChange={(on) => set("passwordRequireNumber", on)}
              disabled={!canManage}
            />
          </SettingRow>
          <SettingRow
            title="Require a symbol"
            description="For example ! @ # $ %"
          >
            <Switch
              label="Require a symbol"
              checked={draft.passwordRequireSymbol}
              onChange={(on) => set("passwordRequireSymbol", on)}
              disabled={!canManage}
            />
          </SettingRow>
        </div>
      </Card>

      <Card
        title="Authentication"
        description="How people sign in to the admin console."
      >
        <div className="divide-y divide-line">
          <SettingRow
            title="Require two-factor authentication"
            description="Everyone with admin console access must turn on 2FA."
          >
            <Switch
              label="Require two-factor authentication"
              checked={draft.requireTwoFactorForAdmins}
              onChange={(on) => set("requireTwoFactorForAdmins", on)}
              disabled={!canManage}
            />
          </SettingRow>
          <SettingRow
            title="Session timeout"
            description="Sign people out after this long without activity."
          >
            <SelectField
              label="Session timeout"
              value={String(draft.sessionTimeoutMinutes)}
              onChange={(v) => set("sessionTimeoutMinutes", Number(v))}
              options={SESSION_TIMEOUT_OPTIONS}
              disabled={!canManage}
              className="w-40"
            />
          </SettingRow>
          <SettingRow
            title="Lock after failed sign-ins"
            description="Lock an account after this many wrong passwords in a row."
          >
            <SelectField
              label="Lock after failed sign-ins"
              value={String(draft.maxFailedSignIns)}
              onChange={(v) => set("maxFailedSignIns", Number(v))}
              options={FAILED_SIGN_IN_OPTIONS}
              disabled={!canManage}
              className="w-40"
            />
          </SettingRow>
        </div>
      </Card>

      {canManage && (
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            disabled={!dirty}
            onClick={() => setDraft(settings)}
          >
            Discard
          </Button>
          <Button disabled={!dirty} onClick={() => void handleSave()}>
            Save changes
          </Button>
        </div>
      )}
    </>
  );
}
