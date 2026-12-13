import { useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import SelectField from "@/components/ui/SelectField";
import TextField from "@/components/ui/TextField";
import { ROLE_COLORS } from "@/config/roles";
import type { RoleColor, RoleDef } from "@/types/role";

const FORM_ID = "role-form";

export type RoleFormValues = {
  name: string;
  description: string;
  color: RoleColor;
  copyFrom: string | null;
};

type Props = {
  role?: RoleDef; // có thì là sửa, không có là tạo mới
  roles: RoleDef[];
  onClose: () => void;
  // Trả về thông báo lỗi nếu không lưu được, hoặc null nếu thành công (trang cha sẽ đóng hộp thoại)
  onSubmit: (values: RoleFormValues) => Promise<string | null>;
};

// Form tách riêng: mỗi lần mở hộp thoại là một form mới
function RoleForm({ role, roles, onSubmit }: Omit<Props, "onClose">) {
  const [name, setName] = useState(role?.name ?? "");
  const [description, setDescription] = useState(role?.description ?? "");
  const [color, setColor] = useState<RoleColor>(role?.color ?? "orange");
  const [copyFrom, setCopyFrom] = useState(""); // "" = bắt đầu không có quyền nào
  const [error, setError] = useState("");
  const submitting = useRef(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    if (name.trim().length === 0) {
      setError("Enter a role name.");
      return;
    }
    submitting.current = true;
    setError(
      (await onSubmit({
        name,
        description,
        color,
        copyFrom: copyFrom || null,
      })) ?? "",
    );
    submitting.current = false;
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-4">
      <TextField
        label="Name"
        autoFocus
        maxLength={40}
        value={name}
        disabled={role?.isSystem}
        hint={
          role?.isSystem ? "System role names can’t be changed." : undefined
        }
        onChange={(e) => {
          setName(e.target.value);
          setError("");
        }}
        placeholder="e.g. Support agent"
        error={error}
      />
      <TextField
        label="Description"
        maxLength={120}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What is this role for?"
      />

      <div>
        <p className="mb-1.5 text-[13px] font-medium">Color</p>
        <div
          role="radiogroup"
          aria-label="Color"
          className="flex flex-wrap gap-2.5"
        >
          {ROLE_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              role="radio"
              aria-checked={color === c.value}
              aria-label={c.label}
              title={c.label}
              onClick={() => setColor(c.value)}
              className={`h-7 w-7 rounded-full ring-offset-2 transition ${c.swatch} ${
                color === c.value ? "ring-2 ring-slate-900" : "hover:scale-110"
              }`}
            />
          ))}
        </div>
      </div>

      {!role && (
        <div>
          <p className="mb-1.5 text-[13px] font-medium">Starting permissions</p>
          <SelectField
            label="Starting permissions"
            value={copyFrom}
            onChange={setCopyFrom}
            options={[
              { value: "", label: "No permissions" },
              ...roles.map((r) => ({
                value: r.id,
                label: `Copy from ${r.name}`,
              })),
            ]}
          />
          <p className="mt-1.5 text-[12px] text-muted">
            You can fine-tune them in the permission matrix.
          </p>
        </div>
      )}
    </form>
  );
}

export default function RoleFormDialog({
  role,
  roles,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      open
      onClose={onClose}
      title={role ? "Edit role" : "New role"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID}>
            {role ? "Save changes" : "Create role"}
          </Button>
        </>
      }
    >
      <RoleForm role={role} roles={roles} onSubmit={onSubmit} />
    </Modal>
  );
}
