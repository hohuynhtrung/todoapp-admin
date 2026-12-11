import type { ReactNode } from "react";
import { useAuth } from "@/contexts/auth-context";
import ForbiddenPage from "@/pages/Forbidden/ForbiddenPage";

// Không đủ quyền thì hiện trang 403 (vẫn nằm trong khung có sidebar)
export default function RequirePermission({
  permission,
  children,
}: {
  permission: string;
  children: ReactNode;
}) {
  const { can } = useAuth();
  return can(permission) ? (
    <>{children}</>
  ) : (
    <ForbiddenPage permission={permission} />
  );
}
