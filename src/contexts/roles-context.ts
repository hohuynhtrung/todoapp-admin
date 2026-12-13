import { createContext, useContext } from "react";
import type { RoleColor, RoleDef } from "@/types/role";

export type RolesStatus = "idle" | "loading" | "ready" | "error";
type RoleInput = { name: string; description: string; color: RoleColor };

export type RolesContextValue = {
  roles: RoleDef[];
  status: RolesStatus;
  getRole: (id: string) => RoleDef | undefined;
  reload: () => void;
  // Các hàm dưới ném ApiError khi server từ chối (trùng tên, vai trò đang có người dùng...)
  createRole: (
    input: RoleInput & { copyFrom: string | null },
  ) => Promise<RoleDef>;
  updateRole: (id: string, input: RoleInput) => Promise<RoleDef>;
  deleteRole: (id: string) => Promise<void>;
  savePermissions: (changes: Record<string, string[]>) => Promise<void>;
};

export const RolesContext = createContext<RolesContextValue | null>(null);

export function useRoles() {
  const ctx = useContext(RolesContext);
  if (!ctx) throw new Error("useRoles must be used inside <RolesProvider>");
  return ctx;
}
