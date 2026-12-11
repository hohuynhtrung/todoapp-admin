import { createContext, useContext } from "react";
import type { RoleColor, RoleDef } from "@/types/role";

export type RoleInput = { name: string; description: string; color: RoleColor };
export type RoleResult =
  | { ok: true; role: RoleDef }
  | { ok: false; error: string };

export type RolesContextValue = {
  roles: RoleDef[];
  getRole: (id: string) => RoleDef | undefined;
  // copyFrom: id vai trò để sao chép danh sách quyền (null = bắt đầu không có quyền nào)
  createRole: (input: RoleInput & { copyFrom: string | null }) => RoleResult;
  updateRole: (id: string, input: RoleInput) => RoleResult;
  deleteRole: (id: string) => void;
  // changes: id vai trò → danh sách quyền mới
  setPermissions: (changes: Record<string, string[]>) => void;
};

export const RolesContext = createContext<RolesContextValue | null>(null);

export function useRoles() {
  const ctx = useContext(RolesContext);
  if (!ctx) throw new Error("useRoles must be used inside <RolesProvider>");
  return ctx;
}
