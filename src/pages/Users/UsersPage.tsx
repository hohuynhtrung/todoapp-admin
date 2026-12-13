import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getErrorMessage } from "@/api/errors";
import { usersApi } from "@/api/endpoints";
import { UserPlusIcon, UsersIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingBlock from "@/components/ui/LoadingBlock";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import BulkActionBar from "@/components/users/BulkActionBar";
import InviteUserDialog from "@/components/users/InviteUserDialog";
import type { UserAction } from "@/components/users/user-actions";
import UserDrawer from "@/components/users/UserDrawer";
import UsersTable from "@/components/users/UsersTable";
import UsersToolbar from "@/components/users/UsersToolbar";
import { usePreferences } from "@/contexts/preferences-context";
import { useRoles } from "@/contexts/roles-context";
import { useToast } from "@/contexts/toast-context";
import { useSelection } from "@/hooks/useSelection";
import { useUserGuards } from "@/hooks/useUserGuards";
import { useUsersList } from "@/hooks/useUsersList";
import type { AdminUser, InviteInput, Role } from "@/types/user";
import { plural } from "@/utils/format";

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
      body: `${names} will be signed out everywhere and won’t be able to sign in until you unlock the account.`,
      label: "Lock",
      danger: false,
    };
  }
  return {
    title: `Delete ${plural(users.length, "user")}?`,
    body: `${names} will be permanently removed together with their data. This can’t be undone.`,
    label: "Delete",
    danger: true,
  };
}

export default function UsersPage() {
  const { toast } = useToast();
  const { getRole } = useRoles();
  const { can, canBulk, isUntouchable } = useUserGuards();
  const { preferences } = usePreferences();
  const [searchParams] = useSearchParams();

  // Vào từ thẻ vai trò (/users?role=admin) thì lọc sẵn theo vai trò đó
  const roleParam = searchParams.get("role");
  const list = useUsersList({
    pageSize: preferences.pageSize,
    initialRole: roleParam && getRole(roleParam) ? roleParam : "all",
  });
  const selection = useSelection<AdminUser>();

  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState>(null);

  // Lấy từ danh sách hiện tại để ngăn chi tiết luôn đúng dữ liệu (xóa người thì ngăn tự đóng)
  const drawerUser = list.rows.find((u) => u.id === drawerId) ?? null;
  const selectableRows = list.rows.filter((u) => !isUntouchable(u));

  // Khóa, mở khóa, xóa: server trả về những người đã làm và những người bị bỏ qua (kèm lý do)
  const runBulk = async (
    action: "lock" | "unlock" | "delete",
    targets: AdminUser[],
  ) => {
    try {
      const ids = targets.map((u) => u.id);
      const result = await (action === "lock"
        ? usersApi.lock(ids)
        : action === "unlock"
          ? usersApi.unlock(ids)
          : usersApi.remove(ids));
      selection.deselect(result.done);
      list.reload();

      if (result.done.length === 0) {
        toast(result.skipped[0]?.reason ?? "Nothing to do.", "error");
        return;
      }
      const noun = action === "delete" ? "user" : "account";
      const verb =
        action === "lock"
          ? "Locked"
          : action === "unlock"
            ? "Unlocked"
            : "Deleted";
      const extra =
        result.skipped.length > 0
          ? ` ${plural(result.skipped.length, "account")} skipped.`
          : "";
      toast(`${verb} ${plural(result.done.length, noun)}.${extra}`);
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
  };

  const runAction = (action: UserAction, targets: AdminUser[]) => {
    // Giao diện đã ẩn nút; đây là lớp phòng thủ thứ hai (bảo mật thật nằm ở server)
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
        usersApi
          .resendInvite(targets[0].id)
          .then(() => toast(`Invitation sent to ${targets[0].email}.`))
          .catch((err) => toast(getErrorMessage(err), "error"));
        return;

      case "unlock": {
        const locked = actionable.filter((u) => u.status === "locked");
        if (locked.length === 0) {
          toast("No locked accounts selected.", "error");
          return;
        }
        void runBulk("unlock", locked);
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
    void runBulk(confirm.action, confirm.users);
    setConfirm(null);
  };

  const handleInvite = async (input: InviteInput) => {
    try {
      await usersApi.invite(input.email.trim(), input.role);
      setInviteOpen(false);
      toast(`Invitation sent to ${input.email.trim().toLowerCase()}.`);
      list.reload();
      return null;
    } catch (err) {
      return getErrorMessage(err);
    }
  };

  const handleRoleChange = async (id: string, role: Role) => {
    try {
      await usersApi.changeRole(id, role);
      list.reload();
      toast(`Role updated to ${getRole(role)?.name ?? role}.`);
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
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
            query={list.query}
            onQueryChange={list.setQuery}
            role={list.role}
            onRoleChange={list.setRole}
            status={list.status}
            onStatusChange={list.setStatus}
            hasFilters={list.hasFilters}
            onClear={list.clearFilters}
          />
        </div>

        {canBulk && selection.size > 0 && (
          <BulkActionBar
            count={selection.size}
            onLock={() => runAction("lock", selection.items)}
            onUnlock={() => runAction("unlock", selection.items)}
            onDelete={() => runAction("delete", selection.items)}
            onClear={selection.clear}
          />
        )}

        {list.error ? (
          <ErrorState
            message={getErrorMessage(list.error)}
            onRetry={list.reload}
          />
        ) : list.data === null ? (
          <LoadingBlock />
        ) : list.total === 0 ? (
          <EmptyState
            icon={UsersIcon}
            title="No users found"
            description="Try a different search or clear the filters."
            action={
              list.hasFilters && (
                <Button variant="secondary" onClick={list.clearFilters}>
                  Clear filters
                </Button>
              )
            }
          />
        ) : (
          <div
            className={
              list.loading
                ? "opacity-60 transition-opacity"
                : "transition-opacity"
            }
          >
            <UsersTable
              rows={list.rows}
              sort={list.sort}
              onSort={list.toggleSort}
              selected={selection.ids}
              onToggle={(id) => {
                const user = list.rows.find((u) => u.id === id);
                if (user) selection.toggle(user);
              }}
              onTogglePage={(on) => selection.setMany(selectableRows, on)}
              onOpen={(user) => runAction("view", [user])}
              onAction={(action, user) => runAction(action, [user])}
            />
          </div>
        )}

        <Pagination
          page={list.page}
          pageSize={list.pageSize}
          total={list.total}
          onPageChange={list.setPage}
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
