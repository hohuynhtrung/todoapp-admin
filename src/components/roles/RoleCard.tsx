import { Link } from "react-router-dom";
import { PencilIcon, TrashIcon } from "@/components/icons";
import ActionMenu, { type MenuItem } from "@/components/ui/ActionMenu";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { ALL_PERMISSION_KEYS } from "@/config/permissions";
import { roleSwatch } from "@/config/roles";
import type { RoleDef } from "@/types/role";
import { plural } from "@/utils/format";

type Props = {
  role: RoleDef;
  userCount: number;
  canManage: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

export default function RoleCard({
  role,
  userCount,
  canManage,
  onEdit,
  onDelete,
}: Props) {
  const blockDelete = role.isSystem || userCount > 0;
  const deleteHint = role.isSystem
    ? "System roles can’t be deleted."
    : userCount > 0
      ? `Reassign the ${plural(userCount, "user")} with this role first.`
      : undefined;

  const items: MenuItem[] = [
    {
      label: "Edit role",
      icon: <PencilIcon width={18} height={18} className="text-muted" />,
      onClick: onEdit,
    },
    {
      label: "Delete role",
      icon: <TrashIcon width={18} height={18} />,
      tone: "danger",
      onClick: onDelete,
      disabled: blockDelete,
      title: deleteHint,
    },
  ];

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`h-3 w-3 shrink-0 rounded-full ${roleSwatch(role.color)}`}
          />
          <h3 className="truncate text-[15px] font-semibold">{role.name}</h3>
          {role.isSystem && <Badge>System</Badge>}
        </div>
        {canManage && (
          <ActionMenu items={items} label={`Actions for ${role.name}`} />
        )}
      </div>

      <p className="mt-2 min-h-10 text-[13px] leading-5 text-muted">
        {role.description || "No description."}
      </p>

      <div className="mt-4 flex items-center gap-6 border-t border-line pt-4 text-[13px]">
        <span className="text-muted">
          {userCount > 0 ? (
            <Link
              to={`/users?role=${encodeURIComponent(role.id)}`}
              className="font-semibold text-ink hover:underline"
            >
              {plural(userCount, "user")}
            </Link>
          ) : (
            <strong className="font-semibold text-ink">0 users</strong>
          )}
        </span>
        <span className="text-muted">
          <strong className="font-semibold text-ink">
            {role.permissions.length}
          </strong>{" "}
          of {ALL_PERMISSION_KEYS.length} permissions
        </span>
      </div>
    </Card>
  );
}
