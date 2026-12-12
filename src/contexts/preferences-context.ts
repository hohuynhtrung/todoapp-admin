import { createContext, useContext } from "react";
import type { UserPreferences } from "@/types/settings";

export type PreferencesContextValue = {
  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
};

export const PreferencesContext = createContext<PreferencesContextValue | null>(
  null,
);

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx)
    throw new Error("usePreferences must be used inside <PreferencesProvider>");
  return ctx;
}
