import { useEffect, useState, type ReactNode } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { PERMISSION_GROUPS, PERMISSIONS_BY_KEY } from "@/config/permissions";
import { SUPER_ADMIN_ROLE_ID } from "@/config/roles";
import { useAuth } from "@/contexts/auth-context";
import { usePermissionDraft } from "@/hooks/usePermissionDraft";
import type { RoleDef } from "@/types/role";
import { plural } from "@/utils/format";

type Props = {
  roles: RoleDef[];
  userCounts: Record<string, number>;
  readOnly: boolean; // không có quyền roles:manage
  onSave: (changes: Record<string, string[]>) => Promise<boolean>; // true = đã lưu
};

const labelOf = (key: string) => PERMISSIONS_BY_KEY[key]?.label ?? key;

const SUPER_ADMIN_HINT = "Super admin always has every permission.";
const READ_ONLY_HINT = "You don’t have permission to change roles.";
const SELF_HINT =
  "You can’t remove this from your own role, or you’d lock yourself out.";
// Hai quyền người dùng cần để còn quản lý được vai trò
const SELF_KEYS = ["roles:view", "roles:manage"];

export default function PermissionMatrix({
  roles,
  userCounts,
  readOnly,
  onSave,
}: Props) {
  const { user } = useAuth();
  const draft = usePermissionDraft(roles);
  const [confirming, setConfirming] = useState(false);

  const dirty = draft.changes.length > 0;
  const totalChanges = draft.changes.reduce(
    (n, c) => n + c.added.length + c.removed.length,
    0,
  );

  // Cảnh báo khi đóng hoặc tải lại tab lúc còn thay đổi chưa lưu
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // Lý do một ô không chỉnh được (null = chỉnh được)
  const lockReason = (role: RoleDef, keys: string[]) => {
    if (role.id === SUPER_ADMIN_ROLE_ID) return SUPER_ADMIN_HINT;
    if (readOnly) return READ_ONLY_HINT;
    if (role.id === user?.role && keys.some((k) => SELF_KEYS.includes(k)))
      return SELF_HINT;
    return null;
  };

  const handleSave = async () => {
    const saved = await onSave(draft.payload());
    setConfirming(false);
    if (saved) draft.discard(); // lưu lỗi thì giữ bản nháp để người dùng thử lại
  };

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
      <header className="border-b border-line px-5 py-4">
        <h2 className="text-[15px] font-semibold">Permission matrix</h2>
        <p className="mt-0.5 text-[13px] text-muted">
          {readOnly
            ? "You can see what each role is allowed to do, but you can’t change it."
            : "Tick what each role is allowed to do. Changes are applied when you save."}
        </p>
      </header>

      {dirty && (
        <div className="flex flex-wrap items-center gap-3 border-b border-amber-200 bg-amber-50 px-5 py-2.5">
          <p className="text-[14px] font-medium text-amber-800">
            {plural(totalChanges, "unsaved change")} in{" "}
            {plural(draft.changes.length, "role")}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="secondary" onClick={draft.discard}>
              Discard
            </Button>
            <Button onClick={() => setConfirming(true)}>Save changes</Button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[14px]">
          <thead>
            <tr className="border-b border-line">
              <th
                scope="col"
                className="sticky left-0 z-10 min-w-64 border-r border-line bg-white px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wide text-muted"
              >
                Permission
              </th>
              {roles.map((role) => (
                <th
                  key={role.id}
                  scope="col"
                  className="min-w-32 px-3 py-3 text-center"
                >
                  <div className="flex flex-col items-center gap-1">
                    <Badge tone={role.color}>{role.name}</Badge>
                    <span className="text-[11px] font-normal text-muted">
                      {plural(userCounts[role.id] ?? 0, "user")}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {PERMISSION_GROUPS.map((group) => {
              const keys = group.permissions.map((p) => p.key);
              return (
                <GroupRows key={group.id}>
                  {/* Dòng tiêu đề nhóm: tick một lần cho cả nhóm */}
                  <tr className="border-t border-line bg-slate-50">
                    <th
                      scope="rowgroup"
                      className="sticky left-0 z-10 border-r border-line bg-slate-50 px-4 py-2 text-left text-[12px] font-semibold uppercase tracking-wide text-muted"
                    >
                      {group.label}
                    </th>
                    {roles.map((role) => {
                      const forcedOn = role.id === SUPER_ADMIN_ROLE_ID;
                      const reason = lockReason(role, keys);
                      const onCount = keys.filter(
                        (k) => forcedOn || draft.has(role, k),
                      ).length;
                      return (
                        <td key={role.id} className="px-3 py-2 text-center">
                          <Checkbox
                            label={`Grant every ${group.label} permission to ${role.name}`}
                            checked={onCount === keys.length}
                            indeterminate={onCount > 0 && onCount < keys.length}
                            disabled={reason !== null}
                            title={reason ?? undefined}
                            onChange={(on) => draft.setMany(role, keys, on)}
                          />
                        </td>
                      );
                    })}
                  </tr>

                  {group.permissions.map((permission) => (
                    <tr key={permission.key} className="border-t border-line">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 border-r border-line bg-white px-4 py-3 text-left font-normal"
                      >
                        <span className="block text-[14px] font-medium">
                          {permission.label}
                        </span>
                        <span className="block text-[12px] text-muted">
                          {permission.description}
                        </span>
                      </th>
                      {roles.map((role) => {
                        const forcedOn = role.id === SUPER_ADMIN_ROLE_ID;
                        const reason = lockReason(role, [permission.key]);
                        return (
                          <td key={role.id} className="px-3 py-3 text-center">
                            <Checkbox
                              label={`${role.name}: ${permission.label}`}
                              checked={
                                forcedOn || draft.has(role, permission.key)
                              }
                              disabled={reason !== null}
                              title={reason ?? undefined}
                              onChange={() =>
                                draft.toggle(role, permission.key)
                              }
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </GroupRows>
              );
            })}
          </tbody>
        </table>
      </div>

      {confirming && (
        <ConfirmDialog
          title={`Save changes to ${plural(draft.changes.length, "role")}?`}
          confirmLabel="Save changes"
          onConfirm={handleSave}
          onClose={() => setConfirming(false)}
        >
          <p>
            These changes take effect immediately for everyone with these roles.
          </p>
          <ul className="mt-3 space-y-3">
            {draft.changes.map((change) => {
              const role = roles.find((r) => r.id === change.roleId);
              return (
                <li key={change.roleId}>
                  <p className="font-semibold text-ink">
                    {role?.name ?? change.roleId}
                  </p>
                  {change.added.length > 0 && (
                    <p className="text-emerald-700">
                      + {change.added.map(labelOf).join(", ")}
                    </p>
                  )}
                  {change.removed.length > 0 && (
                    <p className="text-rose-600">
                      − {change.removed.map(labelOf).join(", ")}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </ConfirmDialog>
      )}
    </section>
  );
}

// Gom các dòng của một nhóm quyền (Fragment có tên, để gán `key` cho từng nhóm)
function GroupRows({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
