// src/types/dashboard.ts
import type { AuditEvent } from "./audit";

export type SignInPoint = { day: string; success: number; failed: number };
export type RoleCount = { role: string; name: string; count: number };
export type AttentionItem = {
  id: string;
  tone: "danger" | "warning" | "info";
  count: number;
  text: string;
};
export type Stat = { value: number; deltaPct: number | null };

export type DashboardData = {
  stats: {
    totalUsers: Stat;
    activeSessions: Stat;
    admins: Stat;
    failedSignIns24h: Stat;
  };
  signIns: SignInPoint[];
  roleDistribution: RoleCount[];
  recentActivity: AuditEvent[];
  attention: AttentionItem[];
};
