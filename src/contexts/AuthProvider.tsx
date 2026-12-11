import { useEffect, useState, type ReactNode } from "react";
import { DEMO_ACCOUNT_EMAILS, DEMO_PASSWORD } from "@/data/accounts.mock";
import { useAudit } from "./audit-context";
import { AuthContext, type SignInResult } from "./auth-context";
import { useRoles } from "./roles-context";
import { useUsers } from "./users-context";

const STORAGE_KEY = "todoapp-admin:session";
const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function readSession() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { users } = useUsers();
  const { getRole } = useRoles();
  const { record, setActor } = useAudit();
  const [sessionUserId, setSessionUserId] = useState<string | null>(
    readSession,
  );
  const [endedReason, setEndedReason] = useState<string | null>(null);

  // Người đăng nhập luôn lấy từ danh sách hiện tại: bị khóa, xóa hay đổi vai trò là giao diện đổi theo
  const found = sessionUserId
    ? (users.find((u) => u.id === sessionUserId) ?? null)
    : null;
  const rolePermissions = found ? (getRole(found.role)?.permissions ?? []) : [];
  const accessible =
    found !== null && found.status === "active" && rolePermissions.length > 0;
  const user = accessible ? found : null;
  const permissions: ReadonlySet<string> = new Set(user ? rolePermissions : []);

  // Phiên không còn hợp lệ (bị khóa, bị xóa, mất hết quyền...): đăng xuất ngay
  if (sessionUserId && !accessible) {
    setSessionUserId(null);
    if (found)
      setEndedReason("Your session ended because your access changed.");
  }

  // Giữ phiên qua lần tải lại trang
  useEffect(() => {
    try {
      if (sessionUserId) localStorage.setItem(STORAGE_KEY, sessionUserId);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* trình duyệt chặn lưu trữ: bỏ qua */
    }
  }, [sessionUserId]);

  // Cho nhật ký biết ai đang thao tác (các provider khác ghi sự kiện qua record())
  useEffect(() => {
    setActor(user ? { name: user.name, email: user.email } : null);
  }, [user, setActor]);

  const signIn = async (
    email: string,
    password: string,
  ): Promise<SignInResult> => {
    await wait(400); // giả lập thời gian gọi server
    const normalized = email.trim().toLowerCase();
    const target = users.find((u) => u.email.toLowerCase() === normalized);
    const actor = { name: target?.name ?? normalized, email: normalized };

    const fail = (error: string, reason: string): SignInResult => {
      record({
        action: "security.sign_in_failed",
        target: normalized,
        actor,
        changes: [{ label: "Reason", before: null, after: reason }],
      });
      return { ok: false, error };
    };

    // Cùng một thông báo cho "sai email" và "sai mật khẩu" để không lộ email nào có thật
    if (
      !target ||
      !DEMO_ACCOUNT_EMAILS.includes(normalized) ||
      password !== DEMO_PASSWORD
    ) {
      return fail(
        "Incorrect email or password.",
        "Incorrect email or password",
      );
    }
    if (target.status === "locked") {
      return fail(
        "This account is locked. Ask a super admin to unlock it.",
        "Account locked",
      );
    }
    if (target.status === "pending") {
      return fail(
        "This account hasn’t been activated yet.",
        "Account not activated",
      );
    }
    if ((getRole(target.role)?.permissions.length ?? 0) === 0) {
      return fail(
        "This account doesn’t have access to the admin console.",
        "No admin console access",
      );
    }

    setEndedReason(null);
    setSessionUserId(target.id);
    record({ action: "security.sign_in", target: null, actor });
    return { ok: true };
  };

  const signOut = () => {
    if (user) {
      record({
        action: "security.sign_out",
        target: null,
        actor: { name: user.name, email: user.email },
      });
    }
    setSessionUserId(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        roleName: user ? (getRole(user.role)?.name ?? user.role) : "",
        permissions,
        can: (permission) => permissions.has(permission),
        endedReason,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
