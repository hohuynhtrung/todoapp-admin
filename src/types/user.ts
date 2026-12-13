export type Role = string;
export type UserStatus = "active" | "pending" | "locked";
export type InviteInput = { email: string; role: Role };

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  twoFactor: boolean;
  lastSignInAt: string | null; // ISO; null = chưa từng đăng nhập
  createdAt: string; // ISO
};
