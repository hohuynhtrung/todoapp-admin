import { useNavigate } from "react-router-dom";
import {
  EyeIcon,
  LockIcon,
  MailIcon,
  TrashIcon,
  UnlockIcon,
  FileTextIcon,
} from "@/components/icons";
import ActionMenu, { type MenuItem } from "@/components/ui/ActionMenu";
import { useUserGuards } from "@/hooks/useUserGuards";
import type { AdminUser } from "@/types/user";
import type { UserAction } from "./user-actions";

type Props = {
  user: AdminUser;
  onAction: (action: UserAction, user: AdminUser) => void;
};

export default function UserRowMenu({ user, onAction }: Props) {
  const navigate = useNavigate();
  const { can, isUntouchable, isSelf } = useUserGuards();
  const untouchable = isUntouchable(user);
  const hint = untouchable
    ? isSelf(user)
      ? "You can’t lock or delete your own account."
      : "Super admins can’t be locked or deleted."
    : undefined;
  const icon = { width: 18, height: 18, className: "text-muted" };

  // Chỉ liệt kê các thao tác người đang đăng nhập có quyền làm
  const items: MenuItem[] = [
    {
      label: "View details",
      icon: <EyeIcon {...icon} />,
      onClick: () => onAction("view", user),
    },
  ];

  if (can("content:view")) {
    items.push({
      label: "View content",
      icon: <FileTextIcon {...icon} />,
      onClick: () => navigate(`/content?owner=${user.id}`),
    });
  }

  if (user.status === "pending" && can("users:invite")) {
    items.push({
      label: "Resend invitation",
      icon: <MailIcon {...icon} />,
      onClick: () => onAction("resend", user),
    });
  }

  if (can("users:lock")) {
    items.push(
      user.status === "locked"
        ? {
            label: "Unlock account",
            icon: <UnlockIcon {...icon} />,
            onClick: () => onAction("unlock", user),
          }
        : {
            label: "Lock account",
            icon: <LockIcon {...icon} />,
            onClick: () => onAction("lock", user),
            disabled: untouchable,
            title: hint,
          },
    );
  }

  if (can("users:delete")) {
    items.push({
      label: "Delete user",
      icon: <TrashIcon width={18} height={18} />,
      tone: "danger",
      onClick: () => onAction("delete", user),
      disabled: untouchable,
      title: hint,
    });
  }

  return <ActionMenu items={items} label={`Actions for ${user.name}`} />;
}
