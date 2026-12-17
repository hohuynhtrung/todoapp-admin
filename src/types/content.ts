import type { Paged } from "./api";

export type ContentOwner = { id: string; name: string; email: string };

export type TaskItem = {
  id: string;
  title: string;
  priority: number; // 1 (cao nhất) đến 4
  dueDate: string | null;
  completed: boolean;
  isSubtask: boolean;
  owner: ContentOwner;
  project: { id: string; name: string } | null; // null = Inbox
  createdAt: string;
  moderated: boolean; // đang bị ẩn
};

export type ProjectItem = {
  id: string;
  name: string;
  owner: ContentOwner;
  taskCount: number;
  createdAt: string;
  moderated: boolean;
};

export type ModerationEntry = {
  id: string;
  reason: string;
  moderator: string;
  at: string;
  restoredAt: string | null;
};

export type TaskDetail = TaskItem & {
  description: string;
  dueTime: string | null;
  recurring: boolean;
  labels: string[];
  subtasks: { id: string; title: string; completed: boolean }[];
  history: ModerationEntry[];
};

export type ProjectDetail = ProjectItem & {
  openTasks: number;
  completedTasks: number;
  recentTasks: { id: string; title: string; completed: boolean }[];
  history: ModerationEntry[];
};

// Người sở hữu hoặc project đang được lọc (giao diện hiện thành chip)
export type ContentContext = {
  owner: { id: string; name: string } | null;
  project: { id: string; name: string } | null;
};

export type ContentPage<T> = Paged<T> & { context: ContentContext };
