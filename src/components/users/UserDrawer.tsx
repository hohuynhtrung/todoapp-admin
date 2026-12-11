import type { ReactNode } from "react";
import { LockIcon, MailIcon, TrashIcon, UnlockIcon } from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Drawer from "@/components/ui/Drawer";
import SelectField from "@/components/ui/SelectField";
import { Link } from "react-router-dom";
import { SUPER_ADMIN_ROLE_ID } from "@/config/roles";
import { useRoles } from "@/contexts/roles-context";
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

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 text-[14px]">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

const sectionTitle =
  "text-[12px] font-semibold uppercase tracking-wide text-muted";

export default function UserDrawer({
  user,
  onClose,
  onRoleChange,
  onAction,
}: Props) {
  const protectedUser = user ? isProtectedUser(user) : false;
  const { roles, getRole } = useRoles();
  const roleOptions = (
    protectedUser ? roles : roles.filter((r) => r.id !== SUPER_ADMIN_ROLE_ID)
  ).map((r) => ({
    value: r.id,
    label: r.name,
  }));
  const currentRole = user ? getRole(user.role) : undefined;

  return (
    <Drawer
      open={user !== null}
      onClose={onClose}
      title="User details"
      footer={
        user && (
          <>
            {user.status === "pending" && (
              <Button
                variant="secondary"
                icon={<MailIcon width={16} height={16} />}
                onClick={() => onAction("resend", user)}
              >
                Resend invitation
              </Button>
            )}
            {user.status === "locked" ? (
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
                disabled={protectedUser}
                onClick={() => onAction("lock", user)}
              >
                Lock
              </Button>
            )}
            <Button
              variant="danger"
              icon={<TrashIcon width={16} height={16} />}
              disabled={protectedUser}
              onClick={() => onAction("delete", user)}
            >
              Delete
            </Button>
          </>
        )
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
                disabled={protectedUser}
              />
            </div>
            <p className="mt-2 text-[13px] leading-5 text-muted">
              {currentRole?.description}
            </p>
            <p className="mt-1 text-[13px] text-muted">
              {currentRole?.permissions.length ?? 0} permissions ·{" "}
              <Link
                to="/roles"
                className="font-medium text-brand-600 hover:underline"
              >
                View in Roles
              </Link>
            </p>
            {protectedUser && (
              <p className="mt-2 text-[12px] text-amber-700">
                Super admins can’t be changed, locked or deleted from here.
              </p>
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
          </section>
        </>
      )}
    </Drawer>
  );
}
