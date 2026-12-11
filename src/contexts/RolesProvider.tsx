import { useState, type ReactNode } from "react";
import { PERMISSIONS_BY_KEY } from "@/config/permissions";
import { ROLE_COLORS, SUPER_ADMIN_ROLE_ID } from "@/config/roles";
import { MOCK_ROLES } from "@/data/roles.mock";
import type { AuditChange } from "@/types/audit";
import type { RoleColor, RoleDef } from "@/types/role";
import { plural } from "@/utils/format";
import { useAudit } from "./audit-context";
import { RolesContext, type RoleInput, type RoleResult } from "./roles-context";

const permissionLabel = (key: string) => PERMISSIONS_BY_KEY[key]?.label ?? key;
const colorLabel = (color: RoleColor) =>
  ROLE_COLORS.find((c) => c.value === color)?.label ?? color;

export function RolesProvider({ children }: { children: ReactNode }) {
  const { record } = useAudit();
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
    record({
      action: "role.create",
      target: role.name,
      changes: [
        {
          label: "Permissions",
          before: null,
          after: plural(role.permissions.length, "permission"),
        },
        ...(source
          ? [{ label: "Copied from", before: null, after: source.name }]
          : []),
      ],
    });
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

    const changes: AuditChange[] = [];
    if (current.name !== next.name)
      changes.push({ label: "Name", before: current.name, after: next.name });
    if (current.description !== next.description) {
      changes.push({
        label: "Description",
        before: current.description || null,
        after: next.description || null,
      });
    }
    if (current.color !== next.color) {
      changes.push({
        label: "Color",
        before: colorLabel(current.color),
        after: colorLabel(next.color),
      });
    }
    if (changes.length > 0)
      record({ action: "role.update", target: next.name, changes });

    return { ok: true, role: next };
  };

  const deleteRole = (id: string) => {
    const role = getRole(id);
    if (!role || role.isSystem) return;
    setRoles((prev) => prev.filter((r) => r.id !== id));
    record({
      action: "role.delete",
      target: role.name,
      changes: [
        {
          label: "Permissions",
          before: plural(role.permissions.length, "permission"),
          after: null,
        },
      ],
    });
  };

  // Super admin luôn có đủ quyền nên bỏ qua mọi thay đổi gửi cho vai trò này
  const setPermissions = (changes: Record<string, string[]>) => {
    for (const role of roles) {
      if (role.id === SUPER_ADMIN_ROLE_ID || !Object.hasOwn(changes, role.id))
        continue;
      const next = changes[role.id];
      const added = next.filter((k) => !role.permissions.includes(k));
      const removed = role.permissions.filter((k) => !next.includes(k));
      if (added.length === 0 && removed.length === 0) continue;

      const eventChanges: AuditChange[] = [];
      if (added.length > 0) {
        eventChanges.push({
          label: "Granted",
          before: null,
          after: added.map(permissionLabel).join(", "),
        });
      }
      if (removed.length > 0) {
        eventChanges.push({
          label: "Revoked",
          before: removed.map(permissionLabel).join(", "),
          after: null,
        });
      }
      record({
        action: "permission.update",
        target: role.name,
        changes: eventChanges,
      });
    }

    setRoles((prev) =>
      prev.map((r) =>
        r.id !== SUPER_ADMIN_ROLE_ID && Object.hasOwn(changes, r.id)
          ? { ...r, permissions: changes[r.id] }
          : r,
      ),
    );
  };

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
