import { useMemo, useState } from "react";
import { getErrorMessage } from "@/api/errors";
import { PlusIcon } from "@/components/icons";
import PermissionMatrix from "@/components/roles/PermissionMatrix";
import RoleCard from "@/components/roles/RoleCard";
import RoleFormDialog, {
  type RoleFormValues,
} from "@/components/roles/RoleFormDialog";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import PageHeader from "@/components/ui/PageHeader";
import { useAuth } from "@/contexts/auth-context";
import { useRoles } from "@/contexts/roles-context";
import { useToast } from "@/contexts/toast-context";
import type { RoleDef } from "@/types/role";
import { plural } from "@/utils/format";

type FormState = { role?: RoleDef } | null; // { } = tạo mới, { role } = sửa

export default function RolesPage() {
  const { toast } = useToast();
  const { can, refreshMe } = useAuth();
  const { roles, createRole, updateRole, deleteRole, savePermissions } =
    useRoles();
  const canManage = can("roles:manage");

  const [form, setForm] = useState<FormState>(null);
  const [deleting, setDeleting] = useState<RoleDef | null>(null);

  const userCounts = useMemo(
    () => Object.fromEntries(roles.map((r) => [r.id, r.userCount])),
    [roles],
  );

  const handleSubmit = async (values: RoleFormValues) => {
    try {
      if (form?.role) {
        const role = await updateRole(form.role.id, values);
        toast(`Role “${role.name}” updated.`);
      } else {
        const role = await createRole(values);
        toast(`Role “${role.name}” created.`);
      }
      setForm(null);
      return null;
    } catch (err) {
      return getErrorMessage(err);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const target = deleting;
    setDeleting(null);
    try {
      await deleteRole(target.id);
      toast(`Role “${target.name}” deleted.`);
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
  };

  const handleSavePermissions = async (changes: Record<string, string[]>) => {
    try {
      await savePermissions(changes);
      await refreshMe(); // nếu vừa đổi quyền của chính vai trò mình, giao diện cập nhật ngay
      toast(
        `Permissions updated for ${plural(Object.keys(changes).length, "role")}.`,
      );
      return true;
    } catch (err) {
      toast(getErrorMessage(err), "error");
      return false;
    }
  };

  return (
    <>
      <PageHeader
        title="Roles"
        description="Create roles and decide what each one is allowed to do."
        actions={
          canManage ? (
            <Button
              icon={<PlusIcon width={18} height={18} />}
              onClick={() => setForm({})}
            >
              New role
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {roles.map((role) => (
          <RoleCard
            key={role.id}
            role={role}
            userCount={role.userCount}
            canManage={canManage}
            onEdit={() => setForm({ role })}
            onDelete={() => setDeleting(role)}
          />
        ))}
      </div>

      <div className="mt-6">
        <PermissionMatrix
          roles={roles}
          userCounts={userCounts}
          readOnly={!canManage}
          onSave={handleSavePermissions}
        />
      </div>

      {form && (
        <RoleFormDialog
          role={form.role}
          roles={roles}
          onClose={() => setForm(null)}
          onSubmit={handleSubmit}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete role?"
          confirmLabel="Delete"
          danger
          onConfirm={() => void handleDelete()}
          onClose={() => setDeleting(null)}
        >
          The role <strong className="text-ink">{deleting.name}</strong> and its
          permissions will be removed. This can’t be undone.
        </ConfirmDialog>
      )}
    </>
  );
}
