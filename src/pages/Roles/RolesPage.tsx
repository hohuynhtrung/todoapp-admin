import { useMemo, useState } from "react";
import { PlusIcon } from "@/components/icons";
import PermissionMatrix from "@/components/roles/PermissionMatrix";
import RoleCard from "@/components/roles/RoleCard";
import RoleFormDialog, {
  type RoleFormValues,
} from "@/components/roles/RoleFormDialog";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import PageHeader from "@/components/ui/PageHeader";
import { useRoles } from "@/contexts/roles-context";
import { useToast } from "@/contexts/toast-context";
import { useUsers } from "@/hooks/useUsers";
import type { RoleDef } from "@/types/role";
import { plural } from "@/utils/format";
import { useAuth } from "@/contexts/auth-context";

type FormState = { role?: RoleDef } | null; // { } = tạo mới, { role } = sửa

export default function RolesPage() {
  const { toast } = useToast();
  const { roles, createRole, updateRole, deleteRole, setPermissions } =
    useRoles();
  const { users } = useUsers();

  const [form, setForm] = useState<FormState>(null);
  const [deleting, setDeleting] = useState<RoleDef | null>(null);

  const { can } = useAuth();
  const canManage = can("roles:manage");

  const userCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const u of users) counts[u.role] = (counts[u.role] ?? 0) + 1;
    return counts;
  }, [users]);

  const handleSubmit = (values: RoleFormValues) => {
    if (form?.role) {
      const result = updateRole(form.role.id, values);
      if (!result.ok) return result.error;
      toast(`Role “${result.role.name}” updated.`);
    } else {
      const result = createRole(values);
      if (!result.ok) return result.error;
      toast(`Role “${result.role.name}” created.`);
    }
    setForm(null);
    return null;
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteRole(deleting.id);
    toast(`Role “${deleting.name}” deleted.`);
    setDeleting(null);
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
            userCount={userCounts[role.id] ?? 0}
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
          onSave={(changes) => {
            setPermissions(changes);
            toast(
              `Permissions updated for ${plural(Object.keys(changes).length, "role")}.`,
            );
          }}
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
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        >
          The role <strong className="text-ink">{deleting.name}</strong> and its
          permissions will be removed. This can’t be undone.
        </ConfirmDialog>
      )}
    </>
  );
}
