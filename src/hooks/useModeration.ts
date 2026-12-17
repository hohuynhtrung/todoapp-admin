import { ApiError } from "@/api/client";
import { getErrorMessage } from "@/api/errors";
import {
  contentApi,
  type ContentKind,
  type ModerationAction,
} from "@/api/endpoints";
import { useToast } from "@/contexts/toast-context";

const DONE: Record<ModerationAction, string> = {
  redact: "Hidden. The owner was notified.",
  restore: "Restored. The owner was notified.",
  delete: "Deleted. The owner was notified.",
};

// Trả về thông báo lỗi (để hộp thoại hiện ngay trong khung) hoặc null nếu thành công
export function useModeration(kind: ContentKind, onChanged: () => void) {
  const { toast } = useToast();

  return async (
    action: ModerationAction,
    id: string,
    reason?: string,
  ): Promise<string | null> => {
    try {
      await contentApi.moderate(kind, id, action, reason);
      toast(DONE[action]);
      onChanged();
      return null;
    } catch (err) {
      // Mục đã bị xóa hoặc đã đổi: tải lại để danh sách đúng với thực tế
      if (err instanceof ApiError && (err.status === 404 || err.status === 409))
        onChanged();
      return getErrorMessage(err);
    }
  };
}
