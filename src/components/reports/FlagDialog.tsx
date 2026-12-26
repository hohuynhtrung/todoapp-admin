import { useRef, useState, type FormEvent } from "react";
import { getErrorMessage } from "@/api/errors";
import { reportsApi } from "@/api/endpoints";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import SelectField from "@/components/ui/SelectField";
import TextAreaField from "@/components/ui/TextAreaField";
import { CATEGORY_OPTIONS } from "@/config/reports";
import { useToast } from "@/contexts/toast-context";
import type { ReportCategory } from "@/types/report";

const FORM_ID = "flag-form";

type Props = {
  kind: "task" | "project";
  id: string;
  label: string;
  onClose: () => void;
};

function FlagForm({ kind, id, onClose }: Omit<Props, "label">) {
  const { toast } = useToast();
  const [category, setCategory] = useState<ReportCategory>("inappropriate");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const submitting = useRef(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    if (category === "other" && details.trim().length < 5) {
      setError("Describe what’s wrong.");
      return;
    }
    submitting.current = true;
    try {
      await reportsApi.flag(kind, id, category, details.trim());
      toast("Flagged for review.");
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
      submitting.current = false;
    }
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <p className="mb-1.5 text-[13px] font-medium">Reason</p>
        <SelectField
          label="Reason"
          value={category}
          onChange={setCategory}
          options={CATEGORY_OPTIONS}
        />
      </div>
      <TextAreaField
        label={category === "other" ? "Details" : "Details (optional)"}
        rows={3}
        maxLength={500}
        value={details}
        onChange={(e) => {
          setDetails(e.target.value);
          setError("");
        }}
        error={error}
      />
    </form>
  );
}

export default function FlagDialog({ kind, id, label, onClose }: Props) {
  return (
    <Modal
      open
      onClose={onClose}
      title={`Flag this ${kind} for review`}
      description={`“${label}” goes to the reports queue for someone with moderation rights.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID}>
            Flag
          </Button>
        </>
      }
    >
      <FlagForm kind={kind} id={id} onClose={onClose} />
    </Modal>
  );
}
