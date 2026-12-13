import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import SelectField from "@/components/ui/SelectField";
import TextField from "@/components/ui/TextField";
import { useRef, useState, type FormEvent } from "react";
import type { InviteInput, Role } from "@/types/user";
import { SUPER_ADMIN_ROLE_ID } from "@/config/roles";
import { useRoles } from "@/contexts/roles-context";

const FORM_ID = "invite-user-form";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = {
  onClose: () => void;
  // Trả về thông báo lỗi nếu mời không được, hoặc null nếu thành công (trang cha sẽ đóng hộp thoại)
  onInvite: (input: InviteInput) => Promise<string | null>;
};

// Form tách riêng: mỗi lần mở hộp thoại là một form mới, nên không còn chữ cũ
function InviteForm({ onInvite }: Pick<Props, "onInvite">) {
  const { roles, getRole } = useRoles();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [error, setError] = useState("");

  const submitting = useRef(false);

  const assignable = roles
    .filter((r) => r.id !== SUPER_ADMIN_ROLE_ID)
    .map((r) => ({ value: r.id, label: r.name }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    submitting.current = true;
    setError((await onInvite({ email, role })) ?? "");
    submitting.current = false;
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-4">
      <TextField
        label="Email address"
        type="email"
        autoFocus
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError("");
        }}
        placeholder="name@company.com"
        error={error}
      />
      <div>
        <p className="mb-1.5 text-[13px] font-medium">Role</p>
        <SelectField
          label="Role"
          value={role}
          onChange={setRole}
          options={assignable}
        />
        <p className="mt-1.5 text-[12px] leading-5 text-muted">
          {getRole(role)?.description}
        </p>
      </div>
    </form>
  );
}

export default function InviteUserDialog({ onClose, onInvite }: Props) {
  return (
    <Modal
      open
      onClose={onClose}
      title="Invite user"
      description="They’ll get an email with a link to set up their account."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID}>
            Send invitation
          </Button>
        </>
      }
    >
      <InviteForm onInvite={onInvite} />
    </Modal>
  );
}
