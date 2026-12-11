import { useAuth } from "@/contexts/auth-context";
import type { AdminUser } from "@/types/user";
import { isProtectedUser } from "@/utils/users";

export function useUserGuards() {
  const { user: me, can } = useAuth();

  const isSelf = (u: AdminUser) => u.id === me?.id;

  return {
    can,
    isSelf,
    // Có quyền thao tác hàng loạt (khóa hoặc xóa) thì mới hiện ô chọn
    canBulk: can("users:lock") || can("users:delete"),
    // Không bị khóa, xóa hay đổi vai trò: Super admin và chính mình
    isUntouchable: (u: AdminUser) => isProtectedUser(u) || isSelf(u),
  };
}
