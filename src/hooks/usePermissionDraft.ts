import { useMemo, useState } from "react";
import type { RoleDef } from "@/types/role";

export type RoleChange = { roleId: string; added: string[]; removed: string[] };

export function usePermissionDraft(roles: RoleDef[]) {
  const [draft, setDraft] = useState<Record<string, string[]>>({});

  const effective = (role: RoleDef) => draft[role.id] ?? role.permissions;
  const has = (role: RoleDef, key: string) => effective(role).includes(key);

  const toggle = (role: RoleDef, key: string) =>
    setDraft((prev) => {
      const current = prev[role.id] ?? role.permissions;
      const next = current.includes(key)
        ? current.filter((k) => k !== key)
        : [...current, key];
      return { ...prev, [role.id]: next };
    });

  const setMany = (role: RoleDef, keys: string[], on: boolean) =>
    setDraft((prev) => {
      const set = new Set(prev[role.id] ?? role.permissions);
      for (const key of keys) {
        if (on) set.add(key);
        else set.delete(key);
      }
      return { ...prev, [role.id]: [...set] };
    });

  // So bản nháp với bản đã lưu: tick rồi bỏ tick lại thì không tính là thay đổi
  const changes = useMemo<RoleChange[]>(
    () =>
      roles.flatMap((role) => {
        const next = draft[role.id];
        if (!next) return [];
        const before = new Set(role.permissions);
        const after = new Set(next);
        const added = next.filter((k) => !before.has(k));
        const removed = role.permissions.filter((k) => !after.has(k));
        return added.length > 0 || removed.length > 0
          ? [{ roleId: role.id, added, removed }]
          : [];
      }),
    [roles, draft],
  );

  const payload = (): Record<string, string[]> =>
    Object.fromEntries(changes.map((c) => [c.roleId, draft[c.roleId]]));

  const discard = () => setDraft({});

  return { has, toggle, setMany, changes, payload, discard };
}
