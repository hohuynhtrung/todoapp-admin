import { useState, type FormEvent } from "react";
import { getErrorMessage } from "@/api/errors";
import { meApi } from "@/api/endpoints";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import TextField from "@/components/ui/TextField";
import type { Me } from "@/types/api";

const FORM_ID = "disable-two-factor-form";

type Props = { onClose: () => void; onDisabled: (user: Me) => void };

export default function DisableTwoFactorDialog({ onClose, onDisabled }: Props) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError("Enter your password.");
      return;
    }
    setSaving(true);
    try {
      const { user } = await meApi.disableTwoFactor(password);
      onDisabled(user);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Turn off two-factor authentication?"
      description="Your account will only be protected by your password."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            type="submit"
            form={FORM_ID}
            disabled={saving}
          >
            {saving ? "Turning off..." : "Turn off"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
        <TextField
          label="Confirm with your password"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          error={error}
        />
      </form>
    </Modal>
  );
}
