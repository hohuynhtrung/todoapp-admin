// src/types/api.ts
export type Me = {
  id: string;
  name: string;
  email: string;
  role: string; // id vai trò
  roleName: string;
  permissions: string[];
  twoFactor: boolean;
  twoFactorRequired: boolean; // chính sách bắt buộc 2FA mà người này chưa bật
  createdAt: string;
};

export type Paged<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};
export type BulkResult = {
  done: string[];
  skipped: { id: string; reason: string }[];
};
