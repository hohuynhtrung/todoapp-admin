export type SignInPoint = { day: string; success: number; failed: number };
export type RoleCount = { role: string; count: number };
export type ActivityKind =
  | "role"
  | "security"
  | "invite"
  | "permission"
  | "account";
export type ActivityItem = {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
  kind: ActivityKind;
};
export type AttentionItem = {
  id: string;
  tone: "danger" | "warning" | "info";
  text: string;
  count: number;
};

export const signIns: SignInPoint[] = [
  { day: "Mon", success: 182, failed: 6 },
  { day: "Tue", success: 214, failed: 9 },
  { day: "Wed", success: 198, failed: 4 },
  { day: "Thu", success: 236, failed: 12 },
  { day: "Fri", success: 221, failed: 7 },
  { day: "Sat", success: 96, failed: 3 },
  { day: "Sun", success: 74, failed: 2 },
];

export const roleDistribution: RoleCount[] = [
  { role: "Super admin", count: 3 },
  { role: "Admin", count: 12 },
  { role: "Moderator", count: 28 },
  { role: "Member", count: 1201 },
  { role: "Guest", count: 40 },
];

export const recentActivity: ActivityItem[] = [
  {
    id: "1",
    actor: "Trung",
    action: "changed the role of",
    target: "Minh Anh to Admin",
    time: "5 min ago",
    kind: "role",
  },
  {
    id: "2",
    actor: "System",
    action: "locked the account of",
    target: "nguyen.van.b@example.com (5 failed sign-ins)",
    time: "18 min ago",
    kind: "security",
  },
  {
    id: "3",
    actor: "Lan Pham",
    action: "invited",
    target: "duc.tran@example.com as Member",
    time: "1 hour ago",
    kind: "invite",
  },
  {
    id: "4",
    actor: "Trung",
    action: "updated permissions of the",
    target: "Moderator role (+2 permissions)",
    time: "2 hours ago",
    kind: "permission",
  },
  {
    id: "5",
    actor: "Hoa Nguyen",
    action: "signed in from a new device:",
    target: "Chrome on macOS · Da Nang",
    time: "3 hours ago",
    kind: "security",
  },
  {
    id: "6",
    actor: "Trung",
    action: "deleted the account of",
    target: "old.user@example.com",
    time: "Yesterday",
    kind: "account",
  },
];

export const attention: AttentionItem[] = [
  {
    id: "a1",
    tone: "danger",
    text: "admins don't have two-factor authentication",
    count: 3,
  },
  {
    id: "a2",
    tone: "warning",
    text: "invitations are pending for more than 7 days",
    count: 5,
  },
  {
    id: "a3",
    tone: "info",
    text: "accounts are locked after failed sign-ins",
    count: 2,
  },
];
