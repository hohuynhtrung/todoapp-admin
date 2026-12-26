import type { BadgeTone } from "@/components/ui/Badge";
import type { AuditAction, AuditCategory } from "@/types/audit";

export const CATEGORY_META: Record<
  AuditCategory,
  { label: string; tone: BadgeTone }
> = {
  user: { label: "User", tone: "info" },
  role: { label: "Role", tone: "violet" },
  permission: { label: "Permission", tone: "warning" },
  security: { label: "Security", tone: "danger" },
  settings: { label: "Settings", tone: "neutral" },
  content: { label: "Content", tone: "orange" },
  report: { label: "Report", tone: "brand" }, // trong CATEGORY_META
};

export const CATEGORY_FILTER_OPTIONS: {
  value: AuditCategory | "all";
  label: string;
}[] = [
  { value: "all", label: "All categories" },
  ...(Object.keys(CATEGORY_META) as AuditCategory[]).map((value) => ({
    value,
    label: CATEGORY_META[value].label,
  })),
];

// Câu mô tả = "<người thực hiện> <verb> <đối tượng>", ví dụ "Trung changed the role of Minh Anh"
export const ACTION_META: Record<
  AuditAction,
  { label: string; verb: string; category: AuditCategory }
> = {
  "user.invite": { label: "User invited", verb: "invited", category: "user" },
  "user.role_change": {
    label: "Role changed",
    verb: "changed the role of",
    category: "user",
  },
  "user.lock": {
    label: "Account locked",
    verb: "locked the account of",
    category: "user",
  },
  "user.unlock": {
    label: "Account unlocked",
    verb: "unlocked the account of",
    category: "user",
  },
  "user.delete": {
    label: "User deleted",
    verb: "deleted the account of",
    category: "user",
  },
  "role.create": {
    label: "Role created",
    verb: "created the role",
    category: "role",
  },
  "role.update": {
    label: "Role updated",
    verb: "updated the role",
    category: "role",
  },
  "role.delete": {
    label: "Role deleted",
    verb: "deleted the role",
    category: "role",
  },
  "permission.update": {
    label: "Permissions changed",
    verb: "changed the permissions of",
    category: "permission",
  },
  "security.sign_in": {
    label: "Signed in",
    verb: "signed in",
    category: "security",
  },
  "security.sign_out": {
    label: "Signed out",
    verb: "signed out",
    category: "security",
  },
  "security.sign_in_failed": {
    label: "Sign-in failed",
    verb: "failed to sign in as",
    category: "security",
  },
  "security.new_device": {
    label: "New device",
    verb: "signed in from a new device",
    category: "security",
  },
  "security.account_locked": {
    label: "Auto-locked",
    verb: "automatically locked the account of",
    category: "security",
  },
  "security.two_factor_disabled": {
    label: "2FA turned off",
    verb: "turned off two-factor authentication",
    category: "security",
  },
  "user.profile_update": {
    label: "Profile updated",
    verb: "updated their profile",
    category: "user",
  },
  "security.password_change": {
    label: "Password changed",
    verb: "changed their password",
    category: "security",
  },
  "security.two_factor_enabled": {
    label: "2FA turned on",
    verb: "turned on two-factor authentication",
    category: "security",
  },
  "security.session_revoked": {
    label: "Session revoked",
    verb: "signed out of other devices",
    category: "security",
  },
  "settings.update": {
    label: "Settings changed",
    verb: "changed the system settings",
    category: "settings",
  },
  "content.view": {
    label: "Content viewed",
    verb: "viewed",
    category: "content",
  },
  "content.redact": {
    label: "Content hidden",
    verb: "hid",
    category: "content",
  },
  "content.restore": {
    label: "Content restored",
    verb: "restored",
    category: "content",
  },
  "content.delete": {
    label: "Content deleted",
    verb: "deleted",
    category: "content",
  },
  // trong ACTION_META
  "report.submit": {
    label: "Report received",
    verb: "reported",
    category: "report",
  },
  "report.flag": {
    label: "Flagged for review",
    verb: "flagged",
    category: "report",
  },
  "report.claim": {
    label: "Report taken",
    verb: "started reviewing a report on",
    category: "report",
  },
  "report.resolve": {
    label: "Report resolved",
    verb: "resolved a report on",
    category: "report",
  },
  "report.dismiss": {
    label: "Report dismissed",
    verb: "dismissed a report on",
    category: "report",
  },
};
