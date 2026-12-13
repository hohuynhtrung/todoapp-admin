import type { ReactNode } from "react";
import { rolesApi } from "@/api/endpoints";
import { useQuery } from "@/hooks/useQuery";
import { useAuth } from "./auth-context";
import {
  RolesContext,
  type RolesContextValue,
  type RolesStatus,
} from "./roles-context";

export function RolesProvider({ children }: { children: ReactNode }) {
  const { user, can } = useAuth();
  const canView = can("roles:view");
  // Chưa bật 2FA bắt buộc thì server từ chối các API quản trị, nên chưa tải
  const enabled = Boolean(user) && !user?.twoFactorRequired;

  // Có quyền roles:view thì tải đầy đủ (quyền, số người dùng); không thì chỉ tải bản rút gọn để hiển thị tên vai trò
  const query = useQuery(
    `roles:${user?.id ?? ""}:${canView}`,
    () => (canView ? rolesApi.list() : rolesApi.options()),
    enabled,
  );

  const status: RolesStatus = !enabled
    ? "idle"
    : query.data !== null
      ? "ready"
      : query.error
        ? "error"
        : "loading";
  const roles = query.data ?? [];
  const { reload } = query;

  const value: RolesContextValue = {
    roles,
    status,
    getRole: (id) => roles.find((r) => r.id === id),
    reload,
    createRole: async (input) => {
      const role = await rolesApi.create(input);
      reload();
      return role;
    },
    updateRole: async (id, input) => {
      const role = await rolesApi.update(id, input);
      reload();
      return role;
    },
    deleteRole: async (id) => {
      await rolesApi.remove(id);
      reload();
    },
    savePermissions: async (changes) => {
      await rolesApi.savePermissions(changes);
      reload();
    },
  };

  return (
    <RolesContext.Provider value={value}>{children}</RolesContext.Provider>
  );
}
