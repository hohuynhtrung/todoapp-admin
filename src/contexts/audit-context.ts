import { createContext, useContext } from "react";
import type {
  AuditAction,
  AuditActor,
  AuditChange,
  AuditEvent,
} from "@/types/audit";

// actor: tùy chọn. Không truyền thì dùng người đang đăng nhập (do AuthProvider báo qua setActor)
export type AuditInput = {
  action: AuditAction;
  target: string | null;
  changes?: AuditChange[];
  actor?: AuditActor;
};

export type AuditContextValue = {
  events: AuditEvent[];
  record: (input: AuditInput) => void;
  setActor: (actor: AuditActor | null) => void;
};

export const AuditContext = createContext<AuditContextValue | null>(null);

export function useAudit() {
  const ctx = useContext(AuditContext);
  if (!ctx) throw new Error("useAudit must be used inside <AuditProvider>");
  return ctx;
}
