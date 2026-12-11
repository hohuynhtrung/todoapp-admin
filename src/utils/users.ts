import type { AdminUser, Role, UserStatus } from "@/types/user";

export type UserFilters = {
  query: string;
  role: Role | "all";
  status: UserStatus | "all";
};
export type SortKey = "name" | "lastSignInAt";
export type SortState = { key: SortKey; direction: "asc" | "desc" };

// Super admin không bị khóa, xóa hay đổi vai trò từ giao diện
export const isProtectedUser = (user: AdminUser) => user.role === "super_admin";

export function filterUsers(
  users: AdminUser[],
  { query, role, status }: UserFilters,
) {
  const q = query.trim().toLowerCase();
  return users.filter(
    (u) =>
      (role === "all" || u.role === role) &&
      (status === "all" || u.status === status) &&
      (q === "" ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)),
  );
}

export function sortUsers(users: AdminUser[], { key, direction }: SortState) {
  const sign = direction === "asc" ? 1 : -1;
  return [...users].sort((a, b) => {
    if (key === "name") return a.name.localeCompare(b.name) * sign;
    // Người chưa từng đăng nhập luôn xếp cuối, dù sắp xếp chiều nào
    if (a.lastSignInAt === null && b.lastSignInAt === null) return 0;
    if (a.lastSignInAt === null) return 1;
    if (b.lastSignInAt === null) return -1;
    return (
      (new Date(a.lastSignInAt).getTime() -
        new Date(b.lastSignInAt).getTime()) *
      sign
    );
  });
}
