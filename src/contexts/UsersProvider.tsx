import { useState, type ReactNode } from "react";
import { MOCK_USERS } from "@/data/users.mock";
import type { AdminUser, Role } from "@/types/user";
import { isProtectedUser } from "@/utils/users";
import {
  UsersContext,
  type InviteInput,
  type InviteResult,
} from "./users-context";

export function UsersProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<AdminUser[]>(MOCK_USERS);

  // Chỉ áp dụng cho người không được bảo vệ
  const update = (ids: string[], fn: (u: AdminUser) => AdminUser) => {
    const set = new Set(ids);
    setUsers((prev) =>
      prev.map((u) => (set.has(u.id) && !isProtectedUser(u) ? fn(u) : u)),
    );
  };

  const inviteUser = (input: InviteInput): InviteResult => {
    const email = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, error: "A user with this email already exists." };
    }
    const user: AdminUser = {
      id: crypto.randomUUID(),
      name: email.split("@")[0],
      email,
      role: input.role,
      status: "pending",
      twoFactor: false,
      lastSignInAt: null,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [user, ...prev]);
    return { ok: true, user };
  };

  const changeRole = (id: string, role: Role) =>
    update([id], (u) => ({ ...u, role }));
  const lockUsers = (ids: string[]) =>
    update(ids, (u) => ({ ...u, status: "locked" }));
  // Mở khóa: người đã từng đăng nhập thành Active, người chưa từng thì quay về Pending
  const unlockUsers = (ids: string[]) =>
    update(ids, (u) => ({
      ...u,
      status: u.lastSignInAt ? "active" : "pending",
    }));

  const removeUsers = (ids: string[]) => {
    const set = new Set(ids);
    setUsers((prev) =>
      prev.filter((u) => !(set.has(u.id) && !isProtectedUser(u))),
    );
  };

  return (
    <UsersContext.Provider
      value={{
        users,
        inviteUser,
        changeRole,
        lockUsers,
        unlockUsers,
        removeUsers,
      }}
    >
      {children}
    </UsersContext.Provider>
  );
}
