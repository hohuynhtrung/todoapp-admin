import type {
  AuthSession,
  SystemSettings,
  UserPreferences,
} from "@/types/settings";
import { CURRENT_SESSION } from "./current-admin";

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  passwordMinLength: 8,
  passwordRequireNumber: true,
  passwordRequireSymbol: false,
  requireTwoFactorForAdmins: true,
  sessionTimeoutMinutes: 480,
  maxFailedSignIns: 5,
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  pageSize: 10,
  emailSecurityAlerts: true,
  emailWeeklySummary: false,
};

// Mốc thời gian tính lùi từ lúc nạp trang (tính một lần, không gọi lại trong lúc vẽ giao diện)
const LOADED_AT = Date.now();
const ago = (minutes: number) =>
  new Date(LOADED_AT - minutes * 60_000).toISOString();

// Danh sách phiên giả của một tài khoản: thiết bị này và hai thiết bị khác
export function defaultSessions(): AuthSession[] {
  return [
    { id: "current", ...CURRENT_SESSION, lastActiveAt: ago(0), current: true },
    {
      id: "s-iphone",
      device: "Safari on iPhone",
      location: "Da Nang, VN",
      ip: "14.226.31.7",
      lastActiveAt: ago(135),
      current: false,
    },
    {
      id: "s-linux",
      device: "Firefox on Linux",
      location: "Hanoi, VN",
      ip: "27.72.100.4",
      lastActiveAt: ago(2880),
      current: false,
    },
  ];
}
