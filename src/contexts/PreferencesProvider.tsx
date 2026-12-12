import { useState, type ReactNode } from "react";
import { PAGE_SIZE_OPTIONS } from "@/config/settings";
import { DEFAULT_PREFERENCES } from "@/data/settings.mock";
import type { UserPreferences } from "@/types/settings";
import { PreferencesContext } from "./preferences-context";

const STORAGE_KEY = "todoapp-admin:preferences";

function load(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const saved = JSON.parse(raw) as Partial<UserPreferences>;
    const validPageSize = PAGE_SIZE_OPTIONS.some(
      (o) => o.value === String(saved.pageSize),
    );
    return {
      pageSize: validPageSize
        ? (saved.pageSize as number)
        : DEFAULT_PREFERENCES.pageSize,
      emailSecurityAlerts:
        saved.emailSecurityAlerts ?? DEFAULT_PREFERENCES.emailSecurityAlerts,
      emailWeeklySummary:
        saved.emailWeeklySummary ?? DEFAULT_PREFERENCES.emailWeeklySummary,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(load);

  const updatePreferences = (patch: Partial<UserPreferences>) => {
    const next = { ...preferences, ...patch };
    setPreferences(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* trình duyệt chặn lưu trữ: bỏ qua */
    }
  };

  return (
    <PreferencesContext.Provider value={{ preferences, updatePreferences }}>
      {children}
    </PreferencesContext.Provider>
  );
}
