import type { BadgeTone } from "@/components/ui/Badge";

export type RoleColor = BadgeTone;

export type RoleDef = {
  id: string;
  name: string;
  description: string;
  color: RoleColor;
  isSystem: boolean;
  permissions: string[]; // rỗng nếu người dùng không có quyền roles:view (chỉ tải bản rút gọn)
  permissionCount: number;
  userCount: number;
};
