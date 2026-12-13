import { createContext, useContext } from "react";
import type { Me } from "@/types/api";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";
export type SignInOutcome =
  | { status: "success" }
  | { status: "mfa"; mfaToken: string }
  | { status: "error"; error: string };
export type VerifyOutcome = { ok: true } | { ok: false; error: string };

export type AuthContextValue = {
  status: AuthStatus;
  user: Me | null;
  roleName: string;
  permissions: ReadonlySet<string>;
  can: (permission: string) => boolean;
  endedReason: string | null; // lý do phiên bị kết thúc ngoài ý muốn (hiện ở trang đăng nhập)
  signIn: (email: string, password: string) => Promise<SignInOutcome>;
  verifyTwoFactor: (mfaToken: string, code: string) => Promise<VerifyOutcome>;
  signOut: () => Promise<void>;
  refreshMe: () => Promise<void>; // lấy lại thông tin và quyền mới nhất từ server
  updateUser: (user: Me) => void; // sau khi đổi hồ sơ, bật hoặc tắt 2FA (server trả về user mới)
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
