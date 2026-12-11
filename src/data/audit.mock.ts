import type {
  AuditAction,
  AuditActor,
  AuditChange,
  AuditEvent,
  AuditSession,
} from "@/types/audit";

const minutesAgo = (m: number) =>
  new Date(Date.now() - m * 60_000).toISOString();

const person = (name: string): AuditActor => ({
  name,
  email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
});
const SYSTEM: AuditActor = { name: "System", email: null };

const HCM: AuditSession = {
  ip: "113.161.20.15",
  device: "Chrome on Windows",
  location: "Ho Chi Minh City, VN",
};
const DN: AuditSession = {
  ip: "14.226.31.7",
  device: "Safari on macOS",
  location: "Da Nang, VN",
};
const HN: AuditSession = {
  ip: "27.72.100.4",
  device: "Firefox on Linux",
  location: "Hanoi, VN",
};
const CT: AuditSession = {
  ip: "103.7.40.18",
  device: "Chrome on Android",
  location: "Can Tho, VN",
};
const HP: AuditSession = {
  ip: "171.244.12.9",
  device: "Edge on Windows",
  location: "Hai Phong, VN",
};
const JOB: AuditSession = {
  ip: "internal",
  device: "System job",
  location: "-",
};

const TRUNG = person("Trung");
const LAN = person("Lan Pham");
const MINH = person("Minh Anh");
const HOA = person("Hoa Nguyen");
const VIET = person("Quoc Viet");
const NVB = person("Nguyen Van B");
const ANH = person("Anh Tuan");
const KHOA = person("Van Khoa");

const change = (
  label: string,
  before: string | null,
  after: string | null,
): AuditChange => ({
  label,
  before,
  after,
});

function evt(
  minutes: number,
  actor: AuditActor,
  action: AuditAction,
  target: string | null,
  changes: AuditChange[],
  session: AuditSession,
): Omit<AuditEvent, "id"> {
  return {
    at: minutesAgo(minutes),
    actor,
    action,
    target,
    changes,
    ...session,
  };
}

const RAW = [
  evt(
    5,
    TRUNG,
    "user.role_change",
    "Minh Anh",
    [change("Role", "Member", "Admin")],
    HCM,
  ),
  evt(
    18,
    SYSTEM,
    "security.account_locked",
    "nguyen.van.b@example.com",
    [
      change("Status", "Active", "Locked"),
      change("Reason", null, "5 failed sign-ins in 10 minutes"),
    ],
    JOB,
  ),
  evt(20, NVB, "security.sign_in_failed", "nguyen.van.b@example.com", [], CT),
  evt(21, NVB, "security.sign_in_failed", "nguyen.van.b@example.com", [], CT),
  evt(23, NVB, "security.sign_in_failed", "nguyen.van.b@example.com", [], CT),
  evt(24, NVB, "security.sign_in_failed", "nguyen.van.b@example.com", [], CT),
  evt(26, NVB, "security.sign_in_failed", "nguyen.van.b@example.com", [], CT),
  evt(
    60,
    LAN,
    "user.invite",
    "duc.tran@example.com",
    [change("Role", null, "Member")],
    DN,
  ),
  evt(
    120,
    TRUNG,
    "permission.update",
    "Moderator",
    [change("Granted", null, "View all content, Moderate content")],
    HCM,
  ),
  evt(180, HOA, "security.new_device", null, [], HN),
  evt(
    200,
    TRUNG,
    "user.role_change",
    "Quang Huy",
    [change("Role", "Member", "Moderator")],
    HCM,
  ),
  evt(
    360,
    MINH,
    "user.lock",
    "Tuan Kiet",
    [change("Status", "Active", "Locked")],
    DN,
  ),
  evt(
    480,
    TRUNG,
    "user.role_change",
    "Hoa Nguyen",
    [change("Role", "Member", "Moderator")],
    HCM,
  ),
  evt(600, VIET, "security.sign_in", null, [], HP),
  evt(
    1440,
    TRUNG,
    "user.delete",
    "old.user@example.com",
    [
      change("Email", "old.user@example.com", null),
      change("Role", "Member", null),
    ],
    HCM,
  ),
  evt(
    1500,
    LAN,
    "user.unlock",
    "Thu Trang",
    [change("Status", "Locked", "Active")],
    DN,
  ),
  evt(1700, KHOA, "security.sign_in", null, [], HCM),
  evt(
    1900,
    ANH,
    "security.two_factor_disabled",
    null,
    [change("Two-factor authentication", "Enabled", "Disabled")],
    CT,
  ),
  evt(
    2880,
    TRUNG,
    "permission.update",
    "Admin",
    [change("Revoked", "Manage settings", null)],
    HCM,
  ),
  evt(4320, HOA, "security.sign_in_failed", "hoa.nguyen@example.com", [], HN),
  evt(4400, HOA, "security.sign_in", null, [], HN),
  evt(
    5760,
    LAN,
    "role.update",
    "Auditor",
    [
      change(
        "Description",
        "Read-only access for compliance reviews.",
        "Read-only access to users and audit logs for compliance reviews.",
      ),
    ],
    DN,
  ),
  evt(
    7200,
    TRUNG,
    "user.role_change",
    "Quoc Viet",
    [change("Role", "Member", "Admin")],
    HCM,
  ),
  evt(
    8640,
    SYSTEM,
    "security.account_locked",
    "thu.trang@example.com",
    [
      change("Status", "Active", "Locked"),
      change("Reason", null, "5 failed sign-ins in 10 minutes"),
    ],
    JOB,
  ),
  evt(
    11520,
    MINH,
    "user.invite",
    "hai.dang@example.com",
    [change("Role", null, "Member")],
    DN,
  ),
  evt(
    12960,
    LAN,
    "user.invite",
    "khanh.vy@example.com",
    [change("Role", null, "Member")],
    DN,
  ),
  evt(
    14400,
    TRUNG,
    "role.update",
    "Moderator",
    [change("Color", "Gray", "Blue")],
    HCM,
  ),
  evt(17280, VIET, "security.sign_in", null, [], HP),
  evt(
    20160,
    TRUNG,
    "user.role_change",
    "Lan Pham",
    [change("Role", "Moderator", "Admin")],
    HCM,
  ),
  evt(25920, KHOA, "security.new_device", null, [], HCM),
  evt(
    28800,
    TRUNG,
    "permission.update",
    "Auditor",
    [change("Granted", null, "View roles, Export audit logs")],
    HCM,
  ),
  evt(
    30240,
    TRUNG,
    "role.create",
    "Auditor",
    [change("Permissions", null, "3 permissions")],
    HCM,
  ),
];

export const MOCK_AUDIT_EVENTS: AuditEvent[] = RAW.map((e, i) => ({
  id: `evt-${String(i + 1).padStart(3, "0")}`,
  ...e,
}));
