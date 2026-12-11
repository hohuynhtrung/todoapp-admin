import { createContext, useContext } from "react";
import type { AdminUser } from "@/types/user";

export type SignInResult = { ok: true } | { ok: false; error: string };

export type AuthContextValue = {
  user: AdminUser | null; // người đang đăng nhập, lấy từ danh sách người dùng nên luôn là bản mới nhất
  roleName: string;
  permissions: ReadonlySet<string>;
  can: (permission: string) => boolean;
  endedReason: string | null; // lý do phiên bị kết thúc ngoài ý muốn (hiện ở trang đăng nhập)
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
