import Badge from "@/components/ui/Badge";
import { useRoles } from "@/contexts/roles-context";
import type { Role } from "@/types/user";

export default function RoleBadge({ role }: { role: Role }) {
  const { getRole } = useRoles();
  const def = getRole(role);
  return <Badge tone={def?.color ?? "neutral"}>{def?.name ?? role}</Badge>;
}
