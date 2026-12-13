import type { ReactNode } from "react";
import { settingsApi } from "@/api/endpoints";
import { DEFAULT_SYSTEM_SETTINGS } from "@/config/settings";
import { useQuery } from "@/hooks/useQuery";
import { useAuth } from "./auth-context";
import { SettingsContext, type SettingsStatus } from "./settings-context";

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const enabled = Boolean(user);
  const query = useQuery(
    `settings:${user?.id ?? ""}`,
    () => settingsApi.get(),
    enabled,
  );

  const status: SettingsStatus = !enabled
    ? "idle"
    : query.data !== null
      ? "ready"
      : query.error
        ? "error"
        : "loading";

  const updateSettings = async (
    patch: Parameters<typeof settingsApi.update>[0],
  ) => {
    query.setData(await settingsApi.update(patch));
  };

  return (
    <SettingsContext.Provider
      value={{
        settings: query.data ?? DEFAULT_SYSTEM_SETTINGS,
        status,
        updateSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}
