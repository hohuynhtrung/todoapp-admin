import { createContext, useContext } from "react";
import type { AdminUser, Role } from "@/types/user";

export type InviteInput = { email: string; role: Role };
export type InviteResult =
  | { ok: true; user: AdminUser }
  | { ok: false; error: string };

export type UsersContextValue = {
  users: AdminUser[];
  inviteUser: (input: InviteInput) => InviteResult;
  changeRole: (id: string, role: Role) => void;
  lockUsers: (ids: string[]) => void;
  unlockUsers: (ids: string[]) => void;
  removeUsers: (ids: string[]) => void;
  updateAccount: (
    id: string,
    patch: Partial<Pick<AdminUser, "name" | "twoFactor">>,
  ) => void;
};

export const UsersContext = createContext<UsersContextValue | null>(null);

export function useUsers() {
  const ctx = useContext(UsersContext);
  if (!ctx) throw new Error("useUsers must be used inside <UsersProvider>");
  return ctx;
}
