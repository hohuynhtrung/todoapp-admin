import { useState, type ReactNode } from "react";
import { SUPER_ADMIN_ROLE_ID } from "@/config/roles";
import { MOCK_ROLES } from "@/data/roles.mock";
import type { RoleDef } from "@/types/role";
import { RolesContext, type RoleInput, type RoleResult } from "./roles-context";

export function RolesProvider({ children }: { children: ReactNode }) {
  const [roles, setRoles] = useState<RoleDef[]>(MOCK_ROLES);

  const getRole = (id: string) => roles.find((r) => r.id === id);

  const nameTaken = (name: string, exceptId?: string) =>
    roles.some(
      (r) =>
        r.id !== exceptId &&
        r.name.trim().toLowerCase() === name.trim().toLowerCase(),
    );

  const createRole = (
    input: RoleInput & { copyFrom: string | null },
  ): RoleResult => {
    const name = input.name.trim();
    if (nameTaken(name))
      return { ok: false, error: "A role with this name already exists." };

    const source = input.copyFrom ? getRole(input.copyFrom) : undefined;
    const role: RoleDef = {
      id: `role-${crypto.randomUUID().slice(0, 8)}`,
      name,
      description: input.description.trim(),
      color: input.color,
      isSystem: false,
      permissions: source ? [...source.permissions] : [],
    };
    setRoles((prev) => [...prev, role]);
    return { ok: true, role };
  };

  const updateRole = (id: string, input: RoleInput): RoleResult => {
    const current = getRole(id);
    if (!current) return { ok: false, error: "This role no longer exists." };

    // Tên của vai trò hệ thống được giữ nguyên
    const name = current.isSystem ? current.name : input.name.trim();
    if (nameTaken(name, id))
      return { ok: false, error: "A role with this name already exists." };

    const next: RoleDef = {
      ...current,
      name,
      description: input.description.trim(),
      color: input.color,
    };
    setRoles((prev) => prev.map((r) => (r.id === id ? next : r)));
    return { ok: true, role: next };
  };

  const deleteRole = (id: string) =>
    setRoles((prev) => prev.filter((r) => !(r.id === id && !r.isSystem)));

  // Super admin luôn có đủ quyền nên bỏ qua mọi thay đổi gửi cho vai trò này
  const setPermissions = (changes: Record<string, string[]>) =>
    setRoles((prev) =>
      prev.map((r) =>
        r.id !== SUPER_ADMIN_ROLE_ID && Object.hasOwn(changes, r.id)
          ? { ...r, permissions: changes[r.id] }
          : r,
      ),
    );

  return (
    <RolesContext.Provider
      value={{
        roles,
        getRole,
        createRole,
        updateRole,
        deleteRole,
        setPermissions,
      }}
    >
      {children}
    </RolesContext.Provider>
  );
}
