import { useState, type ReactNode } from "react";
import { getStatusOption } from "@/config/user-options";
import { MOCK_USERS } from "@/data/users.mock";
import type { AdminUser, Role, UserStatus } from "@/types/user";
import { isProtectedUser } from "@/utils/users";
import { useAudit } from "./audit-context";
import { useRoles } from "./roles-context";
import {
  UsersContext,
  type InviteInput,
  type InviteResult,
} from "./users-context";

const unlockedStatus = (u: AdminUser): UserStatus =>
  u.lastSignInAt ? "active" : "pending";

export function UsersProvider({ children }: { children: ReactNode }) {
  const { record } = useAudit();
  const { getRole } = useRoles();
  const [users, setUsers] = useState<AdminUser[]>(MOCK_USERS);

  const roleName = (id: Role) => getRole(id)?.name ?? id;

  // Những người trong danh sách id mà được phép thao tác (bỏ qua người được bảo vệ)
  const pick = (ids: string[]) => {
    const set = new Set(ids);
    return users.filter((u) => set.has(u.id) && !isProtectedUser(u));
  };

  const patch = (targets: AdminUser[], fn: (u: AdminUser) => AdminUser) => {
    const set = new Set(targets.map((u) => u.id));
    setUsers((prev) => prev.map((u) => (set.has(u.id) ? fn(u) : u)));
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
    record({
      action: "user.invite",
      target: email,
      changes: [{ label: "Role", before: null, after: roleName(input.role) }],
    });
    return { ok: true, user };
  };

  const changeRole = (id: string, role: Role) => {
    const [target] = pick([id]);
    if (!target || target.role === role) return; // không đổi gì thì không ghi
    patch([target], (u) => ({ ...u, role }));
    record({
      action: "user.role_change",
      target: target.name,
      changes: [
        { label: "Role", before: roleName(target.role), after: roleName(role) },
      ],
    });
  };

  const lockUsers = (ids: string[]) => {
    const targets = pick(ids).filter((u) => u.status !== "locked");
    patch(targets, (u) => ({ ...u, status: "locked" }));
    for (const u of targets) {
      record({
        action: "user.lock",
        target: u.name,
        changes: [
          {
            label: "Status",
            before: getStatusOption(u.status).label,
            after: "Locked",
          },
        ],
      });
    }
  };

  // Mở khóa: người đã từng đăng nhập thành Active, người chưa từng thì quay về Pending
  const unlockUsers = (ids: string[]) => {
    const targets = pick(ids).filter((u) => u.status === "locked");
    patch(targets, (u) => ({ ...u, status: unlockedStatus(u) }));
    for (const u of targets) {
      record({
        action: "user.unlock",
        target: u.name,
        changes: [
          {
            label: "Status",
            before: "Locked",
            after: getStatusOption(unlockedStatus(u)).label,
          },
        ],
      });
    }
  };

  const removeUsers = (ids: string[]) => {
    const targets = pick(ids);
    const set = new Set(targets.map((u) => u.id));
    setUsers((prev) => prev.filter((u) => !set.has(u.id)));
    for (const u of targets) {
      record({
        action: "user.delete",
        target: u.name,
        changes: [
          { label: "Email", before: u.email, after: null },
          { label: "Role", before: roleName(u.role), after: null },
        ],
      });
    }
  };

  const updateAccount = (
    id: string,
    patch: Partial<Pick<AdminUser, "name" | "twoFactor">>,
  ) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));

  return (
    <UsersContext.Provider
      value={{
        users,
        inviteUser,
        changeRole,
        lockUsers,
        unlockUsers,
        removeUsers,
        updateAccount,
      }}
    >
      {children}
    </UsersContext.Provider>
  );
}
