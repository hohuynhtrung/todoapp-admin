import { download, request } from "./client";
import type { AuditCategory, AuditEvent } from "@/types/audit";
import type { BulkResult, Me, Paged } from "@/types/api";
import type { DashboardData } from "@/types/dashboard";
import type { RoleColor, RoleDef } from "@/types/role";
import type { AuthSession, SystemSettings } from "@/types/settings";
import type { AdminUser, UserStatus } from "@/types/user";
import type {
  ContentPage,
  ProjectDetail,
  ProjectItem,
  TaskDetail,
  TaskItem,
} from "@/types/content";
import type {
  ReportCategory,
  ReportDetail,
  ReportOutcome,
  ReportsPage,
} from "@/types/report";

// Chênh lệch múi giờ của trình duyệt (phút), để server chia ngày đúng theo giờ của bạn
export const TZ_OFFSET = new Date().getTimezoneOffset();

type LoginResponse =
  | { mfaRequired: false; accessToken: string; user: Me }
  | { mfaRequired: true; mfaToken: string };

export const authApi = {
  login: (email: string, password: string) =>
    request<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    }),
  verifyTwoFactor: (mfaToken: string, code: string) =>
    request<{ accessToken: string; user: Me }>("/auth/verify-2fa", {
      method: "POST",
      body: { mfaToken, code },
      auth: false,
    }),
  logout: () => request<null>("/auth/logout", { method: "POST", auth: false }),
};

export const meApi = {
  get: () => request<{ user: Me }>("/me"),
  updateProfile: (name: string) =>
    request<{ user: Me }>("/me", { method: "PATCH", body: { name } }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<null>("/me/password", {
      method: "POST",
      body: { currentPassword, newPassword },
    }),
  startTwoFactorSetup: () =>
    request<{ secret: string; otpauthUrl: string }>("/me/2fa/setup", {
      method: "POST",
    }),
  enableTwoFactor: (code: string) =>
    request<{ user: Me }>("/me/2fa/enable", { method: "POST", body: { code } }),
  disableTwoFactor: (password: string) =>
    request<{ user: Me }>("/me/2fa/disable", {
      method: "POST",
      body: { password },
    }),
  sessions: () =>
    request<{ sessions: AuthSession[] }>("/me/sessions").then(
      (r) => r.sessions,
    ),
  revokeSession: (id: string) =>
    request<null>(`/me/sessions/${id}`, { method: "DELETE" }),
  revokeOtherSessions: () =>
    request<{ revoked: number }>("/me/sessions/revoke-others", {
      method: "POST",
    }),
};

export type UsersQuery = {
  q: string;
  role?: string;
  status?: UserStatus;
  sort: "name" | "lastSignInAt";
  order: "asc" | "desc";
  page: number;
  pageSize: number;
};

export const usersApi = {
  list: (query: UsersQuery) => request<Paged<AdminUser>>("/users", { query }),
  invite: (email: string, roleId: string) =>
    request<{ user: AdminUser }>("/users/invite", {
      method: "POST",
      body: { email, roleId },
    }),
  resendInvite: (id: string) =>
    request<null>(`/users/${id}/resend-invite`, { method: "POST" }),
  changeRole: (id: string, roleId: string) =>
    request<{ user: AdminUser }>(`/users/${id}/role`, {
      method: "PATCH",
      body: { roleId },
    }),
  lock: (ids: string[]) =>
    request<BulkResult>("/users/lock", { method: "POST", body: { ids } }),
  unlock: (ids: string[]) =>
    request<BulkResult>("/users/unlock", { method: "POST", body: { ids } }),
  remove: (ids: string[]) =>
    request<BulkResult>("/users/delete", { method: "POST", body: { ids } }),
};

type RoleInput = { name: string; description: string; color: RoleColor };

export const rolesApi = {
  list: () => request<{ roles: RoleDef[] }>("/roles").then((r) => r.roles),
  // Bản rút gọn cho người không có quyền roles:view (chỉ để hiển thị tên, màu vai trò)
  options: () =>
    request<{ roles: Omit<RoleDef, "permissions" | "userCount">[] }>(
      "/roles/options",
    ).then((r) =>
      r.roles.map((role) => ({ ...role, permissions: [], userCount: 0 })),
    ),
  create: (input: RoleInput & { copyFrom: string | null }) =>
    request<{ role: RoleDef }>("/roles", { method: "POST", body: input }).then(
      (r) => r.role,
    ),
  update: (id: string, input: RoleInput) =>
    request<{ role: RoleDef }>(`/roles/${id}`, {
      method: "PATCH",
      body: input,
    }).then((r) => r.role),
  remove: (id: string) => request<null>(`/roles/${id}`, { method: "DELETE" }),
  savePermissions: (changes: Record<string, string[]>) =>
    request<{ roles: RoleDef[] }>("/roles/permissions", {
      method: "PUT",
      body: { changes },
    }),
};

export type AuditQuery = {
  q: string;
  category?: AuditCategory;
  actor?: string;
  from?: string;
  to?: string;
  tzOffset: number;
  order: "newest" | "oldest";
  page: number;
  pageSize: number;
};

export const auditApi = {
  list: (query: AuditQuery) =>
    request<Paged<AuditEvent>>("/audit-logs", { query }),
  actors: () =>
    request<{ actors: { id: string; name: string }[] }>(
      "/audit-logs/actors",
    ).then((r) => r.actors),
  // Xuất đúng các sự kiện đang lọc (mọi trang, tối đa 10.000 dòng)
  exportCsv: (query: Omit<AuditQuery, "page" | "pageSize">) =>
    download(
      `/audit-logs/export`,
      `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`,
      query,
    ),
};

export const settingsApi = {
  get: () =>
    request<{ settings: SystemSettings }>("/settings").then((r) => r.settings),
  update: (patch: Partial<SystemSettings>) =>
    request<{ settings: SystemSettings }>("/settings", {
      method: "PATCH",
      body: patch,
    }).then((r) => r.settings),
};

export const dashboardApi = {
  get: () =>
    request<DashboardData>("/dashboard", { query: { tzOffset: TZ_OFFSET } }),
};

export type ContentKind = "tasks" | "projects";
export type ModerationAction = "redact" | "restore" | "delete";

export type ContentTasksQuery = {
  q: string;
  owner?: string;
  project?: string;
  status?: "open" | "completed";
  priority?: number;
  moderated?: "true" | "false";
  sort: "newest" | "oldest";
  page: number;
  pageSize: number;
};

export type ContentProjectsQuery = {
  q: string;
  owner?: string;
  moderated?: "true" | "false";
  sort: "newest" | "oldest";
  page: number;
  pageSize: number;
};

export const contentApi = {
  tasks: (query: ContentTasksQuery) =>
    request<ContentPage<TaskItem>>("/content/tasks", { query }),
  projects: (query: ContentProjectsQuery) =>
    request<ContentPage<ProjectItem>>("/content/projects", { query }),
  task: (id: string) =>
    request<{ item: TaskDetail }>(`/content/tasks/${id}`).then((r) => r.item),
  project: (id: string) =>
    request<{ item: ProjectDetail }>(`/content/projects/${id}`).then(
      (r) => r.item,
    ),
  // reason bắt buộc với "redact" và "delete" (chủ sở hữu sẽ đọc được lý do này)
  moderate: (
    kind: ContentKind,
    id: string,
    action: ModerationAction,
    reason?: string,
  ) =>
    request<null>(`/content/${kind}/${id}/${action}`, {
      method: "POST",
      body: reason === undefined ? {} : { reason },
    }),
};

export type ReportsQuery = {
  q: string;
  status: "active" | "resolved" | "dismissed" | "all";
  category?: ReportCategory;
  source?: "user" | "staff";
  sort: "newest" | "oldest";
  page: number;
  pageSize: number;
};

export const reportsApi = {
  list: (query: ReportsQuery) => request<ReportsPage>("/reports", { query }),
  get: (id: string) =>
    request<{ report: ReportDetail }>(`/reports/${id}`).then((r) => r.report),
  // Nhân viên gắn cờ một task hoặc project
  flag: (
    kind: "task" | "project",
    id: string,
    category: ReportCategory,
    details: string,
  ) =>
    request<null>("/reports", {
      method: "POST",
      body: { kind, id, category, details },
    }),
  claim: (id: string) =>
    request<null>(`/reports/${id}/claim`, { method: "POST" }),
  resolve: (id: string, outcome: ReportOutcome, note: string) =>
    request<null>(`/reports/${id}/resolve`, {
      method: "POST",
      body: { outcome, note },
    }),
};
