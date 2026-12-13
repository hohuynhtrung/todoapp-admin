import { createContext, useContext } from "react";
import type { SystemSettings } from "@/types/settings";

export type SettingsStatus = "idle" | "loading" | "ready" | "error";

export type SettingsContextValue = {
  settings: SystemSettings; // chưa tải xong thì là giá trị mặc định
  status: SettingsStatus;
  updateSettings: (patch: Partial<SystemSettings>) => Promise<void>; // ném ApiError khi server từ chối
};

export const SettingsContext = createContext<SettingsContextValue | null>(null);

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx)
    throw new Error("useSettings must be used inside <SettingsProvider>");
  return ctx;
}
