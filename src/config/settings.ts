import type { SystemSettings, UserPreferences } from "@/types/settings";

export const SETTING_LABELS: Record<keyof SystemSettings, string> = {
  passwordMinLength: "Minimum password length",
  passwordRequireNumber: "Require a number in passwords",
  passwordRequireSymbol: "Require a symbol in passwords",
  requireTwoFactorForAdmins: "Require two-factor authentication",
  sessionTimeoutMinutes: "Session timeout",
  maxFailedSignIns: "Lock account after failed sign-ins",
};

function formatMinutes(m: number) {
  if (m % 1440 === 0) return m === 1440 ? "1 day" : `${m / 1440} days`;
  if (m % 60 === 0) return m === 60 ? "1 hour" : `${m / 60} hours`;
  return `${m} minutes`;
}

export function describeSetting(
  key: keyof SystemSettings,
  value: number | boolean,
) {
  if (typeof value === "boolean") return value ? "On" : "Off";
  if (key === "passwordMinLength") return `${value} characters`;
  if (key === "sessionTimeoutMinutes") return formatMinutes(value);
  if (key === "maxFailedSignIns") return `${value} attempts`;
  return String(value);
}

const options = (values: number[], label: (n: number) => string) =>
  values.map((n) => ({ value: String(n), label: label(n) }));

export const PASSWORD_LENGTH_OPTIONS = options(
  [8, 10, 12, 14, 16],
  (n) => `${n} characters`,
);
export const SESSION_TIMEOUT_OPTIONS = options(
  [30, 60, 240, 480, 1440],
  formatMinutes,
);
export const FAILED_SIGN_IN_OPTIONS = options(
  [3, 5, 10],
  (n) => `${n} attempts`,
);
export const PAGE_SIZE_OPTIONS = options([10, 20, 50], (n) => `${n} rows`);

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  passwordMinLength: 8,
  passwordRequireNumber: true,
  passwordRequireSymbol: false,
  requireTwoFactorForAdmins: false,
  sessionTimeoutMinutes: 480,
  maxFailedSignIns: 5,
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  pageSize: 10,
  emailSecurityAlerts: true,
  emailWeeklySummary: false,
};
