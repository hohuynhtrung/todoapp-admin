import { ALL_PERMISSION_KEYS } from "@/config/permissions";
import type { RoleDef } from "@/types/role";

export const MOCK_ROLES: RoleDef[] = [
  {
    id: "super_admin",
    name: "Super admin",
    description: "Full access to everything, including managing other admins.",
    color: "brand",
    isSystem: true,
    permissions: [...ALL_PERMISSION_KEYS],
  },
  {
    id: "admin",
    name: "Admin",
    description:
      "Can manage users, roles and settings, but not other super admins.",
    color: "warning",
    isSystem: true,
    permissions: ALL_PERMISSION_KEYS.filter((k) => k !== "settings:manage"),
  },
  {
    id: "moderator",
    name: "Moderator",
    description: "Can review content and manage regular members.",
    color: "info",
    isSystem: true,
    permissions: [
      "users:view",
      "users:lock",
      "audit:view",
      "content:view",
      "content:moderate",
    ],
  },
  {
    id: "member",
    name: "Member",
    description: "Standard access to their own tasks and projects.",
    color: "success",
    isSystem: true,
    permissions: [],
  },
  {
    id: "guest",
    name: "Guest",
    description: "Read-only access to items shared with them.",
    color: "neutral",
    isSystem: true,
    permissions: [],
  },
  {
    id: "auditor",
    name: "Auditor",
    description:
      "Read-only access to users and audit logs for compliance reviews.",
    color: "violet",
    isSystem: false,
    permissions: [
      "users:view",
      "roles:view",
      "audit:view",
      "audit:export",
      "content:view",
    ],
  },
];
