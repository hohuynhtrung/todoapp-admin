import type { Paged } from "./api";
import type { ProjectDetail, TaskDetail } from "./content";

export type ReportStatus = "open" | "in_review" | "resolved" | "dismissed";
export type ReportCategory =
  | "spam"
  | "abuse"
  | "inappropriate"
  | "illegal"
  | "other";
export type ReportOutcome = "hide" | "delete" | "dismiss" | "resolve";

export type ReportItem = {
  id: string;
  kind: "task" | "project";
  targetId: string | null;
  title: string; // ảnh chụp tiêu đề lúc báo cáo
  owner: { id: string; name: string };
  reporter: { id: string; name: string };
  source: "user" | "staff";
  category: ReportCategory;
  details: string;
  status: ReportStatus;
  assignee: { id: string; name: string } | null;
  resolution: string | null;
  createdAt: string;
  resolvedAt: string | null;
  targetExists: boolean;
  targetModerated: boolean;
};

export type ReportCounts = {
  active: number;
  open: number;
  in_review: number;
  resolved: number;
  dismissed: number;
};
export type ReportsPage = Paged<ReportItem> & { counts: ReportCounts };

export type ReportDetail = ReportItem & {
  relatedCount: number; // số báo cáo khác về cùng mục
  content: TaskDetail | ProjectDetail | null; // null nếu nội dung đã bị xóa
};
