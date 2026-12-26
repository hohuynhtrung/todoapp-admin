import type { ComponentType, SVGProps } from "react";
import {
  ClipboardListIcon,
  DashboardIcon,
  FileTextIcon,
  FlagIcon,
  KeyIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/icons";

export type NavItem = {
  label: string;
  to: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  permission?: string; // quyền cần có để thấy mục này
};

export type NavGroup = { title: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", to: "/dashboard", icon: DashboardIcon }],
  },
  {
    title: "Access control",
    items: [
      {
        label: "Users",
        to: "/users",
        icon: UsersIcon,
        permission: "users:view",
      },
      {
        label: "Roles",
        to: "/roles",
        icon: ShieldIcon,
        permission: "roles:view",
      },
      {
        label: "Permissions",
        to: "/permissions",
        icon: KeyIcon,
        permission: "roles:view",
      },
    ],
  },
  {
    title: "Moderation",
    items: [
      {
        label: "User content",
        to: "/content",
        icon: FileTextIcon,
        permission: "content:view",
      },
      {
        label: "User content",
        to: "/content",
        icon: FileTextIcon,
        permission: "content:view",
      },
      {
        label: "Reports",
        to: "/reports",
        icon: FlagIcon,
        permission: "content:view",
      },
    ],
  },
  {
    title: "Monitoring",
    items: [
      {
        label: "Audit logs",
        to: "/audit-logs",
        icon: ClipboardListIcon,
        permission: "audit:view",
      },
    ],
  },
  {
    title: "System",
    items: [{ label: "Settings", to: "/settings", icon: SettingsIcon }],
  },
];
