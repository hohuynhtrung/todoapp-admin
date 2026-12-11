import type { BadgeTone } from "@/components/ui/Badge";

export type RoleColor = BadgeTone;

export type RoleDef = {
  id: string; // khóa ổn định ("admin", "auditor"...); người dùng tham chiếu vai trò bằng id này
  name: string;
  description: string;
  color: RoleColor;
  isSystem: boolean; // vai trò hệ thống: không xóa, không đổi tên
  permissions: string[]; // danh sách khóa quyền, ví dụ "users:view"
};
