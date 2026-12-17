import Badge, { type BadgeTone } from "@/components/ui/Badge";

const TONES: Record<number, BadgeTone> = {
  1: "danger",
  2: "orange",
  3: "info",
  4: "neutral",
};

export default function PriorityBadge({ priority }: { priority: number }) {
  return <Badge tone={TONES[priority] ?? "neutral"}>P{priority}</Badge>;
}
