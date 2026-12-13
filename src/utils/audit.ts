import { ACTION_META } from "@/config/audit";
import type { AuditEvent } from "@/types/audit";

export type AuditOrder = "newest" | "oldest";

// "Trung changed the role of Minh Anh". Hành động lạ (server thêm sau này) thì hiện nguyên mã
export const describeEvent = (e: AuditEvent) =>
  `${e.actor.name} ${ACTION_META[e.action]?.verb ?? e.action}${e.target ? ` ${e.target}` : ""}`;
