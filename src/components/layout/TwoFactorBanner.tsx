import { Link } from "react-router-dom";
import { AlertIcon } from "@/components/icons";
import { useAuth } from "@/contexts/auth-context";

// Server báo twoFactorRequired khi chính sách bắt buộc 2FA mà người này chưa bật
export default function TwoFactorBanner() {
  const { user } = useAuth();
  if (!user?.twoFactorRequired) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-[14px] text-amber-900 sm:px-6"
    >
      <AlertIcon width={18} height={18} className="shrink-0" />
      <p className="min-w-0 flex-1">
        Your organization requires two-factor authentication. Turn it on to keep
        using the admin console.
      </p>
      <Link to="/settings?tab=security" className="font-semibold underline">
        Set it up now
      </Link>
    </div>
  );
}
