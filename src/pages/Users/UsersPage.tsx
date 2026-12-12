import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { UserPlusIcon, UsersIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import BulkActionBar from "@/components/users/BulkActionBar";
import InviteUserDialog from "@/components/users/InviteUserDialog";
import type { UserAction } from "@/components/users/user-actions";
import UserDrawer from "@/components/users/UserDrawer";
import UsersTable from "@/components/users/UsersTable";
import UsersToolbar from "@/components/users/UsersToolbar";
import { useRoles } from "@/contexts/roles-context";
import { useToast } from "@/contexts/toast-context";
import { useSelection } from "@/hooks/useSelection";
import { useUserGuards } from "@/hooks/useUserGuards";
import { useUsers, type InviteInput } from "@/hooks/useUsers";
import { useUserTable } from "@/hooks/useUserTable";
import type { AdminUser, Role } from "@/types/user";
import { plural } from "@/utils/format";
import { isProtectedUser } from "@/utils/users";
import { usePreferences } from "@/contexts/preferences-context";

type ConfirmState = { action: "lock" | "delete"; users: AdminUser[] } | null;

// Quyền cần có cho từng thao tác (xem chi tiết thì ai vào được trang cũng làm được)
const REQUIRED_PERMISSION: Partial<Record<UserAction, string>> = {
  resend: "users:invite",
  lock: "users:lock",
  unlock: "users:lock",
  delete: "users:delete",
};

function describeConfirm({ action, users }: NonNullable<ConfirmState>) {
  const names =
    users
      .slice(0, 3)
      .map((u) => u.name)
      .join(", ") + (users.length > 3 ? ` and ${users.length - 3} more` : "");

  if (action === "lock") {
    return {
      title: `Lock ${plural(users.length, "account")}?`,
      body: `${names} will be signed out and won’t be able to sign in until you unlock the account.`,
      label: "Lock",
      danger: false,
    };
  }
  return {
    title: `Delete ${plural(users.length, "user")}?`,
    body: `${names} will be permanently removed together with their access. This can’t be undone.`,
    label: "Delete",
    danger: true,
  };
}

export default function UsersPage() {
  const { toast } = useToast();
  const { users, inviteUser, changeRole, lockUsers, unlockUsers, removeUsers } =
    useUsers();
  const { getRole } = useRoles();
  const { can, canBulk, isUntouchable } = useUserGuards();
  const [searchParams] = useSearchParams();
  const { preferences } = usePreferences();

  // Vào từ thẻ vai trò (/users?role=admin) thì lọc sẵn theo vai trò đó
  const roleParam = searchParams.get("role");
  const table = useUserTable(users, {
    pageSize: preferences.pageSize,
    initialRole: roleParam && getRole(roleParam) ? roleParam : "all",
  });

  const selection = useSelection();

  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState>(null);

  // Lấy từ danh sách hiện tại để ngăn chi tiết luôn đúng dữ liệu (xóa người thì ngăn tự đóng)
  const drawerUser = users.find((u) => u.id === drawerId) ?? null;
  const selectedUsers = users.filter((u) => selection.selected.has(u.id));
  const selectableIds = table.rows
    .filter((u) => !isUntouchable(u))
    .map((u) => u.id);

  const runAction = (action: UserAction, targets: AdminUser[]) => {
    // Kiểm tra quyền (giao diện đã ẩn nút, đây là lớp phòng thủ thứ hai; bảo mật thật là ở server)
    const needed = REQUIRED_PERMISSION[action];
    if (needed && !can(needed)) {
      toast("You don’t have permission to do that.", "error");
      return;
    }

    const actionable = targets.filter((u) => !isUntouchable(u));
    const blockedMessage =
      "Super admins and your own account can’t be locked or deleted.";

    switch (action) {
      case "view":
        if (targets[0]) setDrawerId(targets[0].id);
        return;

      case "resend":
        toast(`Invitation sent to ${targets.map((u) => u.email).join(", ")}.`);
        return;

      case "unlock": {
        const locked = actionable.filter((u) => u.status === "locked");
        if (locked.length === 0) {
          toast("No locked accounts selected.", "error");
          return;
        }
        const ids = locked.map((u) => u.id);
        unlockUsers(ids);
        selection.deselect(ids);
        toast(`Unlocked ${plural(ids.length, "account")}.`);
        return;
      }

      case "lock": {
        const lockable = actionable.filter((u) => u.status !== "locked");
        if (lockable.length === 0) {
          toast(
            targets.some(isUntouchable)
              ? blockedMessage
              : "The selected accounts are already locked.",
            "error",
          );
          return;
        }
        setConfirm({ action: "lock", users: lockable });
        return;
      }

      case "delete":
        if (actionable.length === 0) {
          toast(blockedMessage, "error");
          return;
        }
        setConfirm({ action: "delete", users: actionable });
        return;
    }
  };

  const handleConfirm = () => {
    if (!confirm) return;
    const ids = confirm.users.map((u) => u.id);
    if (confirm.action === "lock") {
      lockUsers(ids);
      toast(`Locked ${plural(ids.length, "account")}.`);
    } else {
      removeUsers(ids);
      toast(`Deleted ${plural(ids.length, "user")}.`);
    }
    selection.deselect(ids);
    setConfirm(null);
  };

  const handleInvite = (input: InviteInput) => {
    if (!can("users:invite"))
      return "You don’t have permission to invite users.";
    const result = inviteUser(input);
    if (!result.ok) return result.error;
    setInviteOpen(false);
    toast(`Invitation sent to ${result.user.email}.`);
    return null;
  };

  const handleRoleChange = (id: string, role: Role) => {
    const target = users.find((u) => u.id === id);
    if (
      !can("users:edit") ||
      !target ||
      isUntouchable(target) ||
      isProtectedUser(target)
    ) {
      toast("You don’t have permission to do that.", "error");
      return;
    }
    changeRole(id, role);
    toast(`Role updated to ${getRole(role)?.name ?? role}.`);
  };

  const confirmCopy = confirm ? describeConfirm(confirm) : null;

  return (
    <>
      <PageHeader
        title="Users"
        description="Manage user accounts and their roles."
        actions={
          can("users:invite") ? (
            <Button
              icon={<UserPlusIcon width={18} height={18} />}
              onClick={() => setInviteOpen(true)}
            >
              Invite user
            </Button>
          ) : undefined
        }
      />

      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
        <div className="border-b border-line p-4">
          <UsersToolbar
            query={table.query}
            onQueryChange={table.setQuery}
            role={table.role}
            onRoleChange={table.setRole}
            status={table.status}
            onStatusChange={table.setStatus}
            hasFilters={table.hasFilters}
            onClear={table.clearFilters}
          />
        </div>

        {canBulk && selection.selected.size > 0 && (
          <BulkActionBar
            count={selection.selected.size}
            onLock={() => runAction("lock", selectedUsers)}
            onUnlock={() => runAction("unlock", selectedUsers)}
            onDelete={() => runAction("delete", selectedUsers)}
            onClear={selection.clear}
          />
        )}

        {table.total === 0 ? (
          <EmptyState
            icon={UsersIcon}
            title="No users found"
            description="Try a different search or clear the filters."
            action={
              table.hasFilters && (
                <Button variant="secondary" onClick={table.clearFilters}>
                  Clear filters
                </Button>
              )
            }
          />
        ) : (
          <UsersTable
            rows={table.rows}
            sort={table.sort}
            onSort={table.toggleSort}
            selected={selection.selected}
            onToggle={selection.toggle}
            onTogglePage={(on) => selection.setMany(selectableIds, on)}
            onOpen={(user) => runAction("view", [user])}
            onAction={(action, user) => runAction(action, [user])}
          />
        )}

        <Pagination
          page={table.page}
          pageSize={table.pageSize}
          total={table.total}
          onPageChange={table.setPage}
        />
      </div>

      <UserDrawer
        user={drawerUser}
        onClose={() => setDrawerId(null)}
        onRoleChange={handleRoleChange}
        onAction={(action, user) => runAction(action, [user])}
      />

      {inviteOpen && (
        <InviteUserDialog
          onClose={() => setInviteOpen(false)}
          onInvite={handleInvite}
        />
      )}

      {confirm && confirmCopy && (
        <ConfirmDialog
          title={confirmCopy.title}
          confirmLabel={confirmCopy.label}
          danger={confirmCopy.danger}
          onConfirm={handleConfirm}
          onClose={() => setConfirm(null)}
        >
          {confirmCopy.body}
        </ConfirmDialog>
      )}
    </>
  );
}
