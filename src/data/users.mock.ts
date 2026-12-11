import type { AdminUser, Role, UserStatus } from "@/types/user";

const minutesAgo = (m: number) =>
  new Date(Date.now() - m * 60_000).toISOString();
const daysAgo = (d: number) => minutesAgo(d * 1440);

function user(
  name: string,
  role: Role,
  status: UserStatus,
  twoFactor: boolean,
  lastSignInMinutes: number | null,
  createdDays: number,
): AdminUser {
  const slug = name.toLowerCase().replace(/\s+/g, ".");
  return {
    id: `u-${slug}`,
    name,
    email: `${slug}@example.com`,
    role,
    status,
    twoFactor,
    lastSignInAt:
      lastSignInMinutes === null ? null : minutesAgo(lastSignInMinutes),
    createdAt: daysAgo(createdDays),
  };
}

export const MOCK_USERS: AdminUser[] = [
  user("Trung", "super_admin", "active", true, 2, 420),
  user("Lan Pham", "admin", "active", false, 25, 380),
  user("Minh Anh", "admin", "active", false, 60, 300),
  user("Quoc Viet", "admin", "active", false, 5760, 250),
  user("Hoa Nguyen", "moderator", "active", false, 180, 200),
  user("Quang Huy", "moderator", "active", true, 300, 190),
  user("Anh Tuan", "moderator", "active", false, 900, 150),
  user("Van Khoa", "member", "active", true, 30, 140),
  user("Phuong Linh", "member", "active", false, 360, 120),
  user("Thu Trang", "member", "active", false, 1440, 110),
  user("Duc Anh", "member", "active", false, 2880, 100),
  user("Bao Ngoc", "member", "active", true, 4320, 95),
  user("Gia Bao", "member", "active", false, 5760, 90),
  user("Ngoc Mai", "member", "active", false, 2880, 80),
  user("Hoang Long", "member", "active", false, 7200, 70),
  user("Thao Nguyen", "member", "active", true, 10080, 60),
  user("Kim Chi", "member", "active", false, 57600, 200),
  user("Nguyen Van B", "member", "locked", false, 20, 45),
  user("Tuan Kiet", "member", "locked", false, 12960, 55),
  user("Duc Tran", "member", "pending", false, null, 0),
  user("Khanh Vy", "member", "pending", false, null, 9),
  user("Hai Dang", "member", "pending", false, null, 8),
  user("My Duyen", "guest", "active", false, 17280, 30),
  user("Thanh Tam", "guest", "active", false, 28800, 35),
  user("Bich Phuong", "guest", "active", false, 86400, 150),
  user("Thanh Hai", "auditor", "active", true, 90, 100),
];
