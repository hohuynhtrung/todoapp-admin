import type { AdminUser } from "@/types/user";

export type SortKey = "name" | "lastSignInAt";
export type SortState = { key: SortKey; direction: "asc" | "desc" };

// Super admin không bị khóa, xóa hay đổi vai trò từ giao diện (server cũng chặn)
export const isProtectedUser = (user: AdminUser) => user.role === "super_admin";
