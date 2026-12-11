export type AuditAction =
  | "user.invite"
  | "user.role_change"
  | "user.lock"
  | "user.unlock"
  | "user.delete"
  | "role.create"
  | "role.update"
  | "role.delete"
  | "permission.update"
  | "security.sign_in"
  | "security.sign_in_failed"
  | "security.sign_out"
  | "security.new_device"
  | "security.account_locked"
  | "security.two_factor_disabled";

export type AuditCategory = "user" | "role" | "permission" | "security";

// Một dòng thay đổi: trường nào, giá trị trước, giá trị sau (null = không có)
export type AuditChange = {
  label: string;
  before: string | null;
  after: string | null;
};

export type AuditActor = { name: string; email: string | null }; // email null = hệ thống tự làm
export type AuditSession = { ip: string; device: string; location: string };

export type AuditEvent = {
  id: string;
  at: string; // ISO
  actor: AuditActor;
  action: AuditAction;
  target: string | null; // đối tượng bị tác động (tên người dùng, tên vai trò...)
  changes: AuditChange[];
} & AuditSession;
