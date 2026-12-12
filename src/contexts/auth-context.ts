import { createContext, useContext } from "react";
import type { AuthSession } from "@/types/settings";
import type { AdminUser } from "@/types/user";

export type ActionResult = { ok: true } | { ok: false; error: string };
export type SignInResult = ActionResult;

export type AuthContextValue = {
  user: AdminUser | null; // người đang đăng nhập, lấy từ danh sách người dùng nên luôn là bản mới nhất
  roleName: string;
  permissions: ReadonlySet<string>;
  can: (permission: string) => boolean;
  endedReason: string | null; // lý do phiên bị kết thúc ngoài ý muốn (hiện ở trang đăng nhập)
  sessions: AuthSession[];
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => void;
  // Các thao tác tự phục vụ: luôn chỉ tác động tới người đang đăng nhập
  updateProfile: (input: { name: string }) => ActionResult;
  changePassword: (current: string, next: string) => Promise<ActionResult>;
  setTwoFactor: (enabled: boolean) => void;
  revokeSession: (id: string) => void;
  revokeOtherSessions: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
