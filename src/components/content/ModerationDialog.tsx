import { useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import TextAreaField from "@/components/ui/TextAreaField";

const FORM_ID = "moderation-form";

type Props = {
  action: "redact" | "delete";
  kind: "task" | "project";
  label: string; // tên mục đang xử lý
  warning?: string; // ví dụ: "This also deletes 12 tasks."
  // Trả về thông báo lỗi nếu không được, hoặc null nếu thành công (trang cha sẽ đóng hộp thoại)
  onConfirm: (reason: string) => Promise<string | null>;
  onClose: () => void;
};

// Form tách riêng: mỗi lần mở hộp thoại là một form mới
function ReasonForm({ onConfirm }: Pick<Props, "onConfirm">) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const submitting = useRef(false); // chặn bấm hai lần khi đang chờ server

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    if (reason.trim().length < 5) {
      setError("Write a reason of at least 5 characters.");
      return;
    }
    submitting.current = true;
    setError((await onConfirm(reason.trim())) ?? "");
    submitting.current = false;
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <TextAreaField
        label="Reason"
        rows={3}
        maxLength={300}
        autoFocus
        value={reason}
        onChange={(e) => {
          setReason(e.target.value);
          setError("");
        }}
        placeholder="e.g. Contains offensive language"
        error={error}
        hint="The owner will see this reason in their notifications."
      />
    </form>
  );
}

export default function ModerationDialog({
  action,
  kind,
  label,
  warning,
  onConfirm,
  onClose,
}: Props) {
  const isDelete = action === "delete";

  return (
    <Modal
      open
      onClose={onClose}
      title={isDelete ? `Delete this ${kind}?` : `Hide this ${kind}?`}
      description={
        isDelete
          ? `“${label}” will be permanently deleted. This can’t be undone.${warning ? ` ${warning}` : ""}`
          : `The title and description of “${label}” are replaced with “[Removed by moderator]”. You can restore them later.`
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={isDelete ? "danger" : "primary"}
            type="submit"
            form={FORM_ID}
          >
            {isDelete ? "Delete" : "Hide"}
          </Button>
        </>
      }
    >
      <ReasonForm onConfirm={onConfirm} />
    </Modal>
  );
}
