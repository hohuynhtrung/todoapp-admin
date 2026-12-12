import Card from "@/components/ui/Card";
import SelectField from "@/components/ui/SelectField";
import Switch from "@/components/ui/Switch";
import { PAGE_SIZE_OPTIONS } from "@/config/settings";
import { usePreferences } from "@/contexts/preferences-context";
import SettingRow from "./SettingRow";

export default function PreferencesTab() {
  const { preferences, updatePreferences } = usePreferences();

  return (
    <>
      <Card
        title="Notifications"
        description="Choose which emails you receive."
      >
        <div className="divide-y divide-line">
          <SettingRow
            title="Security alerts"
            description="Email me about sign-ins from new devices and failed sign-in attempts."
          >
            <Switch
              label="Security alerts"
              checked={preferences.emailSecurityAlerts}
              onChange={(on) => updatePreferences({ emailSecurityAlerts: on })}
            />
          </SettingRow>
          <SettingRow
            title="Weekly summary"
            description="A weekly email with new users, role changes and security events."
          >
            <Switch
              label="Weekly summary"
              checked={preferences.emailWeeklySummary}
              onChange={(on) => updatePreferences({ emailWeeklySummary: on })}
            />
          </SettingRow>
        </div>
        <p className="mt-4 text-[12px] text-muted">
          Emails will be sent once the admin console is connected to the server.
        </p>
      </Card>

      <Card title="Tables" description="How long lists are shown.">
        <SettingRow
          title="Rows per page"
          description="Applies to the Users and Audit logs tables."
        >
          <SelectField
            label="Rows per page"
            value={String(preferences.pageSize)}
            onChange={(value) => updatePreferences({ pageSize: Number(value) })}
            options={PAGE_SIZE_OPTIONS}
            className="w-32"
          />
        </SettingRow>
      </Card>
    </>
  );
}
