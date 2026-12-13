import { Navigate, Outlet, useLocation } from "react-router-dom";
import ErrorState from "@/components/ui/ErrorState";
import { useAuth } from "@/contexts/auth-context";
import { useRoles } from "@/contexts/roles-context";
import { useSettings } from "@/contexts/settings-context";
import Splash from "./Splash";

export default function RequireAuth() {
  const { status, user } = useAuth();
  const roles = useRoles();
  const settings = useSettings();
  const location = useLocation();

  if (status === "loading") return <Splash />;
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  // Chính sách bắt buộc 2FA mà chưa bật: chỉ được vào trang Settings để thiết lập
  if (user.twoFactorRequired && !location.pathname.startsWith("/settings")) {
    return <Navigate to="/settings?tab=security" replace />;
  }

  // Chờ dữ liệu nền (vai trò, cài đặt) tải lần đầu rồi mới vẽ trang
  if (roles.status === "loading" || settings.status === "loading")
    return <Splash />;
  if (roles.status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <ErrorState
          message="The admin console couldn’t load. Check that the API is running."
          onRetry={roles.reload}
        />
      </div>
    );
  }
  return <Outlet />;
}
