import { Link } from "react-router-dom";
import { LockIcon, MailIcon, TrashIcon, UnlockIcon } from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import DetailRow from "@/components/ui/DetailRow";
import Drawer from "@/components/ui/Drawer";
import SelectField from "@/components/ui/SelectField";
import { SUPER_ADMIN_ROLE_ID } from "@/config/roles";
import { useRoles } from "@/contexts/roles-context";
import { useUserGuards } from "@/hooks/useUserGuards";
import type { AdminUser, Role } from "@/types/user";
import { formatDate, formatDateTime } from "@/utils/format";
import { isProtectedUser } from "@/utils/users";
import RoleBadge from "./RoleBadge";
import StatusBadge from "./StatusBadge";
import type { UserAction } from "./user-actions";

type Props = {
  user: AdminUser | null; // null = đóng
  onClose: () => void;
  onRoleChange: (id: string, role: Role) => void;
  onAction: (action: UserAction, user: AdminUser) => void;
};

const sectionTitle =
  "text-[12px] font-semibold uppercase tracking-wide text-muted";

export default function UserDrawer({
  user,
  onClose,
  onRoleChange,
  onAction,
}: Props) {
  const { roles, getRole } = useRoles();
  const { can, isUntouchable, isSelf } = useUserGuards();

  const protectedUser = user ? isProtectedUser(user) : false;
  const untouchable = user ? isUntouchable(user) : false;
  const canEditRole = can("users:edit") && !untouchable;
  const currentRole = user ? getRole(user.role) : undefined;

  const roleOptions = (
    protectedUser ? roles : roles.filter((r) => r.id !== SUPER_ADMIN_ROLE_ID)
  ).map((r) => ({
    value: r.id,
    label: r.name,
  }));

  const roleHint = !user
    ? null
    : protectedUser
      ? "Super admins can’t be changed, locked or deleted from here."
      : isSelf(user)
        ? "You can’t change, lock or delete your own account."
        : !can("users:edit")
          ? "You don’t have permission to change roles."
          : null;

  const canResend = user?.status === "pending" && can("users:invite");
  const canToggleLock = can("users:lock");
  const canDelete = can("users:delete");
  const hasFooter = canResend || canToggleLock || canDelete;

  return (
    <Drawer
      open={user !== null}
      onClose={onClose}
      title="User details"
      footer={
        user && hasFooter ? (
          <>
            {canResend && (
              <Button
                variant="secondary"
                icon={<MailIcon width={16} height={16} />}
                onClick={() => onAction("resend", user)}
              >
                Resend invitation
              </Button>
            )}
            {canToggleLock &&
              (user.status === "locked" ? (
                <Button
                  variant="secondary"
                  icon={<UnlockIcon width={16} height={16} />}
                  onClick={() => onAction("unlock", user)}
                >
                  Unlock
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  icon={<LockIcon width={16} height={16} />}
                  disabled={untouchable}
                  onClick={() => onAction("lock", user)}
                >
                  Lock
                </Button>
              ))}
            {canDelete && (
              <Button
                variant="danger"
                icon={<TrashIcon width={16} height={16} />}
                disabled={untouchable}
                onClick={() => onAction("delete", user)}
              >
                Delete
              </Button>
            )}
          </>
        ) : undefined
      }
    >
      {user && (
        <>
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-[17px] font-semibold">{user.name}</p>
              <p className="truncate text-[14px] text-muted">{user.email}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <RoleBadge role={user.role} />
                <StatusBadge status={user.status} />
              </div>
            </div>
          </div>

          <section className="mt-7">
            <h3 className={sectionTitle}>Role</h3>
            <div className="mt-2">
              <SelectField
                label="Role"
                value={user.role}
                onChange={(role) => onRoleChange(user.id, role)}
                options={roleOptions}
                disabled={!canEditRole}
              />
            </div>
            <p className="mt-2 text-[13px] leading-5 text-muted">
              {currentRole?.description}
            </p>
            {can("roles:view") && (
              <p className="mt-1 text-[13px] text-muted">
                {currentRole?.permissionCount ?? 0} permissions ·{" "}
                <Link
                  to="/roles"
                  className="font-medium text-brand-600 hover:underline"
                >
                  View in Roles
                </Link>
              </p>
            )}
            {roleHint && (
              <p className="mt-2 text-[12px] text-amber-700">{roleHint}</p>
            )}
          </section>

          <section className="mt-7">
            <h3 className={sectionTitle}>Account</h3>
            <dl className="mt-1 divide-y divide-line">
              <DetailRow label="Status">
                <StatusBadge status={user.status} />
              </DetailRow>
              <DetailRow label="Two-factor authentication">
                {user.twoFactor ? "Enabled" : "Not enabled"}
              </DetailRow>
              <DetailRow label="Last sign-in">
                {user.lastSignInAt
                  ? formatDateTime(user.lastSignInAt)
                  : "Never"}
              </DetailRow>
              <DetailRow label="Member since">
                {formatDate(user.createdAt)}
              </DetailRow>
            </dl>
            {can("content:view") && (
              <p className="mt-3 text-[13px]">
                <Link
                  to={`/content?owner=${user.id}`}
                  className="font-medium text-brand-600 hover:underline"
                >
                  View this user’s content
                </Link>
              </p>
            )}
          </section>
        </>
      )}
    </Drawer>
  );
}
