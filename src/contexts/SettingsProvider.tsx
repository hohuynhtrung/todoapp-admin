import { useState, type ReactNode } from "react";
import { SETTING_LABELS, describeSetting } from "@/config/settings";
import { DEFAULT_SYSTEM_SETTINGS } from "@/data/settings.mock";
import type { AuditChange } from "@/types/audit";
import type { SystemSettings } from "@/types/settings";
import { useAudit } from "./audit-context";
import { SettingsContext } from "./settings-context";

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { record } = useAudit();
  const [settings, setSettings] = useState<SystemSettings>(
    DEFAULT_SYSTEM_SETTINGS,
  );

  // Ghi nhật ký đúng những mục thật sự đổi, kèm giá trị trước và sau
  const updateSettings = (next: SystemSettings) => {
    const changes: AuditChange[] = (
      Object.keys(next) as (keyof SystemSettings)[]
    )
      .filter((key) => next[key] !== settings[key])
      .map((key) => ({
        label: SETTING_LABELS[key],
        before: describeSetting(key, settings[key]),
        after: describeSetting(key, next[key]),
      }));
    if (changes.length === 0) return;

    setSettings(next);
    record({ action: "settings.update", target: null, changes });
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
