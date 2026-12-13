import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getErrorMessage } from "@/api/errors";
import {
  onSessionLost,
  refreshAccessToken,
  setAccessToken,
} from "@/api/client";
import { authApi, meApi } from "@/api/endpoints";
import type { Me } from "@/types/api";
import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
} from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<Me | null>(null);
  const [endedReason, setEndedReason] = useState<string | null>(null);

  const endSession = useCallback((reason: string | null) => {
    setAccessToken(null);
    setUser(null);
    setStatus("unauthenticated");
    setEndedReason(reason);
  }, []);

  // Khi mở trang: dùng cookie refresh token để lấy lại phiên (nếu còn), rồi tải thông tin người dùng
  useEffect(() => {
    onSessionLost(endSession); // lớp gọi API báo khi phiên đã mất
    let active = true;
    (async () => {
      try {
        if (await refreshAccessToken()) {
          const { user } = await meApi.get();
          if (active) {
            setUser(user);
            setStatus("authenticated");
          }
          return;
        }
      } catch {
        /* server chưa chạy hoặc mất mạng: coi như chưa đăng nhập */
      }
      if (active) setStatus("unauthenticated");
    })();
    return () => {
      active = false;
      onSessionLost(null);
    };
  }, [endSession]);

  const refreshMe = useCallback(async () => {
    try {
      const { user } = await meApi.get();
      setUser(user);
    } catch {
      /* lỗi 401 hoặc bị khóa đã được lớp gọi API xử lý */
    }
  }, []);

  // Quay lại tab thì lấy lại quyền mới nhất (người khác có thể vừa đổi vai trò hoặc quyền của bạn)
  useEffect(() => {
    if (status !== "authenticated") return;
    const onVisible = () => {
      if (document.visibilityState === "visible") void refreshMe();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [status, refreshMe]);

  const signIn = useCallback<AuthContextValue["signIn"]>(
    async (email, password) => {
      try {
        const result = await authApi.login(email, password);
        if (result.mfaRequired)
          return { status: "mfa", mfaToken: result.mfaToken };
        setAccessToken(result.accessToken);
        setUser(result.user);
        setEndedReason(null);
        setStatus("authenticated");
        return { status: "success" };
      } catch (err) {
        return { status: "error", error: getErrorMessage(err) };
      }
    },
    [],
  );

  const verifyTwoFactor = useCallback<AuthContextValue["verifyTwoFactor"]>(
    async (mfaToken, code) => {
      try {
        const result = await authApi.verifyTwoFactor(mfaToken, code);
        setAccessToken(result.accessToken);
        setUser(result.user);
        setEndedReason(null);
        setStatus("authenticated");
        return { ok: true };
      } catch (err) {
        return { ok: false, error: getErrorMessage(err) };
      }
    },
    [],
  );

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* dù server không phản hồi vẫn đăng xuất ở phía giao diện */
    }
    endSession(null);
  }, [endSession]);

  const value = useMemo<AuthContextValue>(() => {
    const permissions: ReadonlySet<string> = new Set(user?.permissions ?? []);
    return {
      status,
      user,
      roleName: user?.roleName ?? "",
      permissions,
      can: (permission) => permissions.has(permission),
      endedReason,
      signIn,
      verifyTwoFactor,
      signOut,
      refreshMe,
      updateUser: setUser,
    };
  }, [status, user, endedReason, signIn, verifyTwoFactor, signOut, refreshMe]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
