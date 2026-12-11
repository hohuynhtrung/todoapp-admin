// StatusBadge.tsx
import Badge from "@/components/ui/Badge";
import { getStatusOption } from "@/config/user-options";
import type { UserStatus } from "@/types/user";

export default function StatusBadge({ status }: { status: UserStatus }) {
  const option = getStatusOption(status);
  return (
    <Badge tone={option.tone}>
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {option.label}
    </Badge>
  );
}
