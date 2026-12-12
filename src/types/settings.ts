// Cài đặt hệ thống (cần quyền settings:manage để sửa)
export type SystemSettings = {
  passwordMinLength: number;
  passwordRequireNumber: boolean;
  passwordRequireSymbol: boolean;
  requireTwoFactorForAdmins: boolean;
  sessionTimeoutMinutes: number;
  maxFailedSignIns: number;
};

// Tùy chọn cá nhân
export type UserPreferences = {
  pageSize: number;
  emailSecurityAlerts: boolean;
  emailWeeklySummary: boolean;
};

// Một phiên đăng nhập (một thiết bị)
export type AuthSession = {
  id: string;
  device: string;
  location: string;
  ip: string;
  lastActiveAt: string; // ISO
  current: boolean; // phiên của thiết bị đang dùng
};
