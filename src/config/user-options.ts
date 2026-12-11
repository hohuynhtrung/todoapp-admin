import type { BadgeTone } from "@/components/ui/Badge";
import type { UserStatus } from "@/types/user";

export type StatusOption = {
  value: UserStatus;
  label: string;
  tone: BadgeTone;
};

export const STATUS_OPTIONS: StatusOption[] = [
  { value: "active", label: "Active", tone: "success" },
  { value: "pending", label: "Pending", tone: "warning" },
  { value: "locked", label: "Locked", tone: "danger" },
];

export const STATUS_FILTER_OPTIONS: {
  value: UserStatus | "all";
  label: string;
}[] = [
  { value: "all", label: "All statuses" },
  ...STATUS_OPTIONS.map(({ value, label }) => ({ value, label })),
];

export const getStatusOption = (status: UserStatus) =>
  STATUS_OPTIONS.find((s) => s.value === status)!;
