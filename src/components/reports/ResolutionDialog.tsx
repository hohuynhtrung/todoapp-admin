import { useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import TextAreaField from "@/components/ui/TextAreaField";
import type { ReportOutcome } from "@/types/report";

const FORM_ID = "resolution-form";

const COPY: Record<
  ReportOutcome,
  {
    title: string;
    description: string;
    label: string;
    button: string;
    danger?: boolean;
    required: boolean;
    hint?: string;
  }
> = {
  hide: {
    title: "Hide this content?",
    description:
      "It’s replaced with “[Removed by moderator]”. Other open reports about it are closed too.",
    label: "Reason (shown to the owner)",
    button: "Hide content",
    required: true,
    hint: "The owner will see this reason in their notifications.",
  },
  delete: {
    title: "Delete this content?",
    description:
      "It’s permanently deleted and can’t be restored. Other open reports about it are closed too.",
    label: "Reason (shown to the owner)",
    button: "Delete content",
    danger: true,
    required: true,
    hint: "The owner will see this reason in their notifications.",
  },
  dismiss: {
    title: "Dismiss this report?",
    description: "No violation found. The reporter is told it was reviewed.",
    label: "Internal note (optional)",
    button: "Dismiss",
    required: false,
  },
  resolve: {
    title: "Mark as resolved?",
    description:
      "Close the report without changing the content, for example after contacting the owner.",
    label: "Internal note (optional)",
    button: "Mark resolved",
    required: false,
  },
};

type Props = {
  outcome: ReportOutcome;
  // Trả về thông báo lỗi nếu không được, hoặc null nếu thành công (nơi gọi sẽ đóng hộp thoại)
  onConfirm: (note: string) => Promise<string | null>;
  onClose: () => void;
};

function NoteForm({
  outcome,
  onConfirm,
}: Pick<Props, "outcome" | "onConfirm">) {
  const copy = COPY[outcome];
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const submitting = useRef(false); // chặn bấm hai lần khi đang chờ server

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    if (copy.required && note.trim().length < 5) {
      setError("Write a reason of at least 5 characters.");
      return;
    }
    submitting.current = true;
    setError((await onConfirm(note.trim())) ?? "");
    submitting.current = false;
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <TextAreaField
        label={copy.label}
        rows={3}
        maxLength={300}
        autoFocus
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          setError("");
        }}
        error={error}
        hint={copy.hint}
      />
    </form>
  );
}

export default function ResolutionDialog({
  outcome,
  onConfirm,
  onClose,
}: Props) {
  const copy = COPY[outcome];
  return (
    <Modal
      open
      onClose={onClose}
      title={copy.title}
      description={copy.description}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={copy.danger ? "danger" : "primary"}
            type="submit"
            form={FORM_ID}
          >
            {copy.button}
          </Button>
        </>
      }
    >
      <NoteForm outcome={outcome} onConfirm={onConfirm} />
    </Modal>
  );
}
