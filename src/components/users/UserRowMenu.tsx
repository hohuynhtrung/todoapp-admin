import {
  EyeIcon,
  LockIcon,
  MailIcon,
  TrashIcon,
  UnlockIcon,
} from "@/components/icons";
import ActionMenu, { type MenuItem } from "@/components/ui/ActionMenu";
import type { AdminUser } from "@/types/user";
import { isProtectedUser } from "@/utils/users";
import type { UserAction } from "./user-actions";

type Props = {
  user: AdminUser;
  onAction: (action: UserAction, user: AdminUser) => void;
};

const PROTECTED_HINT = "Super admins can’t be locked or deleted.";

export default function UserRowMenu({ user, onAction }: Props) {
  const protectedUser = isProtectedUser(user);
  const icon = { width: 18, height: 18, className: "text-muted" };

  const items: MenuItem[] = [
    {
      label: "View details",
      icon: <EyeIcon {...icon} />,
      onClick: () => onAction("view", user),
    },
    ...(user.status === "pending"
      ? [
          {
            label: "Resend invitation",
            icon: <MailIcon {...icon} />,
            onClick: () => onAction("resend", user),
          },
        ]
      : []),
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
          disabled: protectedUser,
          title: protectedUser ? PROTECTED_HINT : undefined,
        },
    {
      label: "Delete user",
      icon: <TrashIcon width={18} height={18} />,
      tone: "danger",
      onClick: () => onAction("delete", user),
      disabled: protectedUser,
      title: protectedUser ? PROTECTED_HINT : undefined,
    },
  ];

  return <ActionMenu items={items} label={`Actions for ${user.name}`} />;
}
