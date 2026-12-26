import type { BadgeTone } from "@/components/ui/Badge";
import type { ReportCategory, ReportStatus } from "@/types/report";

export const CATEGORY_OPTIONS: { value: ReportCategory; label: string }[] = [
  { value: "spam", label: "Spam" },
  { value: "abuse", label: "Harassment or abuse" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "illegal", label: "Illegal content" },
  { value: "other", label: "Other" },
];

export const CATEGORY_LABEL = Object.fromEntries(
  CATEGORY_OPTIONS.map((c) => [c.value, c.label]),
) as Record<ReportCategory, string>;

export const CATEGORY_TONE: Record<ReportCategory, BadgeTone> = {
  spam: "neutral",
  abuse: "danger",
  inappropriate: "warning",
  illegal: "danger",
  other: "neutral",
};

export const STATUS_META: Record<
  ReportStatus,
  { label: string; tone: BadgeTone }
> = {
  open: { label: "Open", tone: "warning" },
  in_review: { label: "In review", tone: "info" },
  resolved: { label: "Resolved", tone: "success" },
  dismissed: { label: "Dismissed", tone: "neutral" },
};
