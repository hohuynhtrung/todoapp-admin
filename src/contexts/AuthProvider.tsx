import { useEffect, useMemo, useState, type ReactNode } from "react";
import { DEMO_ACCOUNT_EMAILS, DEMO_PASSWORD } from "@/data/accounts.mock";
import { defaultSessions } from "@/data/settings.mock";
import type { AuthSession } from "@/types/settings";
import { plural } from "@/utils/format";
import { passwordProblem } from "@/utils/password";
import { useAudit } from "./audit-context";
import {
  AuthContext,
  type ActionResult,
  type SignInResult,
} from "./auth-context";
import { useRoles } from "./roles-context";
import { useSettings } from "./settings-context";
import { useUsers } from "./users-context";

const STORAGE_KEY = "todoapp-admin:session";
const NOT_SIGNED_IN: ActionResult = {
  ok: false,
  error: "You’re not signed in.",
};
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
  const { users, updateAccount } = useUsers();
  const { getRole } = useRoles();
  const { settings } = useSettings();
  const { record, setActor } = useAudit();
  const [sessionUserId, setSessionUserId] = useState<string | null>(
    readSession,
  );
  const [endedReason, setEndedReason] = useState<string | null>(null);
  // Mật khẩu đã đổi trong lúc chạy (giả lập; mất khi tải lại trang) và danh sách phiên theo từng tài khoản
  const [passwordOverrides, setPasswordOverrides] = useState<
    Record<string, string>
  >({});
  const [sessionsByUser, setSessionsByUser] = useState<
    Record<string, AuthSession[]>
  >({});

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

  const userId = user?.id ?? null;
  const sessions = useMemo<AuthSession[]>(
    () => (userId ? (sessionsByUser[userId] ?? defaultSessions()) : []),
    [userId, sessionsByUser],
  );

  const expectedPassword = (id: string) =>
    passwordOverrides[id] ?? DEMO_PASSWORD;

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
      password !== expectedPassword(target.id)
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

  // ----- Các thao tác tự phục vụ (chỉ tác động tới người đang đăng nhập) -----

  const updateProfile = ({ name }: { name: string }): ActionResult => {
    if (!user) return NOT_SIGNED_IN;
    const trimmed = name.trim();
    if (trimmed.length < 2)
      return { ok: false, error: "Name must be at least 2 characters." };
    if (trimmed.length > 60)
      return { ok: false, error: "Name must be 60 characters or fewer." };
    if (trimmed === user.name) return { ok: true };

    updateAccount(user.id, { name: trimmed });
    record({
      action: "user.profile_update",
      target: null,
      changes: [{ label: "Name", before: user.name, after: trimmed }],
    });
    return { ok: true };
  };

  const changePassword = async (
    current: string,
    next: string,
  ): Promise<ActionResult> => {
    if (!user) return NOT_SIGNED_IN;
    await wait(400);
    if (current !== expectedPassword(user.id)) {
      return { ok: false, error: "Your current password is incorrect." };
    }
    if (next === current) {
      return {
        ok: false,
        error: "The new password must be different from the current one.",
      };
    }
    const problem = passwordProblem(next, settings);
    if (problem) return { ok: false, error: problem };

    setPasswordOverrides((prev) => ({ ...prev, [user.id]: next }));
    record({ action: "security.password_change", target: null });
    return { ok: true };
  };

  const setTwoFactor = (enabled: boolean) => {
    if (!user || user.twoFactor === enabled) return;
    updateAccount(user.id, { twoFactor: enabled });
    record({
      action: enabled
        ? "security.two_factor_enabled"
        : "security.two_factor_disabled",
      target: null,
      changes: [
        {
          label: "Two-factor authentication",
          before: enabled ? "Disabled" : "Enabled",
          after: enabled ? "Enabled" : "Disabled",
        },
      ],
    });
  };

  const revokeSession = (id: string) => {
    if (!user) return;
    const target = sessions.find((s) => s.id === id && !s.current);
    if (!target) return;
    setSessionsByUser((prev) => ({
      ...prev,
      [user.id]: sessions.filter((s) => s.id !== id),
    }));
    record({
      action: "security.session_revoked",
      target: null,
      changes: [
        {
          label: "Device",
          before: `${target.device} (${target.location})`,
          after: null,
        },
      ],
    });
  };

  const revokeOtherSessions = () => {
    if (!user) return;
    const others = sessions.filter((s) => !s.current);
    if (others.length === 0) return;
    setSessionsByUser((prev) => ({
      ...prev,
      [user.id]: sessions.filter((s) => s.current),
    }));
    record({
      action: "security.session_revoked",
      target: null,
      changes: [
        {
          label: "Devices",
          before: plural(others.length, "session"),
          after: null,
        },
      ],
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        roleName: user ? (getRole(user.role)?.name ?? user.role) : "",
        permissions,
        can: (permission) => permissions.has(permission),
        endedReason,
        sessions,
        signIn,
        signOut,
        updateProfile,
        changePassword,
        setTwoFactor,
        revokeSession,
        revokeOtherSessions,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
