import { useSearchParams } from "react-router-dom";
import PreferencesTab from "@/components/settings/PreferencesTab";
import ProfileTab from "@/components/settings/ProfileTab";
import SecurityTab from "@/components/settings/SecurityTab";
import SystemTab from "@/components/settings/SystemTab";
import PageHeader from "@/components/ui/PageHeader";
import Tabs from "@/components/ui/Tabs";
import { useAuth } from "@/contexts/auth-context";

type TabId = "profile" | "security" | "preferences" | "system";

export default function SettingsPage() {
  const { can } = useAuth();
  const [params, setParams] = useSearchParams();

  // Ba tab cá nhân ai cũng có; tab System chỉ dành cho người có quyền xem cài đặt hệ thống
  const tabs: { id: TabId; label: string }[] = [
    { id: "profile", label: "Profile" },
    { id: "security", label: "Security" },
    { id: "preferences", label: "Preferences" },
    ...(can("settings:view")
      ? [{ id: "system" as const, label: "System" }]
      : []),
  ];
  const requested = params.get("tab");
  const active: TabId = tabs.find((t) => t.id === requested)?.id ?? "profile";

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your account, security and preferences."
      />
      <Tabs
        label="Settings sections"
        tabs={tabs}
        value={active}
        onChange={(id) => setParams({ tab: id }, { replace: true })}
      />

      <div className="mt-6 max-w-3xl space-y-4">
        {active === "profile" && <ProfileTab />}
        {active === "security" && <SecurityTab />}
        {active === "preferences" && <PreferencesTab />}
        {active === "system" && <SystemTab />}
      </div>
    </>
  );
}
