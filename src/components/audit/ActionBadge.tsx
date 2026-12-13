import Badge from "@/components/ui/Badge";
import { ACTION_META, CATEGORY_META } from "@/config/audit";
import type { AuditAction } from "@/types/audit";

export default function ActionBadge({ action }: { action: AuditAction }) {
  const meta = ACTION_META[action];
  if (!meta) return <Badge tone="neutral">{action}</Badge>;
  return <Badge tone={CATEGORY_META[meta.category].tone}>{meta.label}</Badge>;
}
