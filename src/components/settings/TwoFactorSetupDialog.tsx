import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import TextField from "@/components/ui/TextField";
import FakeQrCode from "./FakeQrCode";

const FORM_ID = "two-factor-form";
const SECRET = "JBSW Y3DP EHPK 3PXP"; // khóa giả
const DEMO_CODE = "123456"; // không có thư viện TOTP, nên giao diện giả nhận đúng mã này

type Props = { onClose: () => void; onVerified: () => void };

export default function TwoFactorSetupDialog({ onClose, onVerified }: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleVerify = (e: FormEvent) => {
    e.preventDefault();
    if (code !== DEMO_CODE) {
      setError("That code is incorrect. Try again.");
      return;
    }
    onVerified();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Set up two-factor authentication"
      description={
        step === 1
          ? "Step 1 of 2: scan the QR code with an authenticator app."
          : "Step 2 of 2: enter the 6-digit code from the app."
      }
      footer={
        step === 1 ? (
          <>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={() => setStep(2)}>Next</Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button type="submit" form={FORM_ID} disabled={code.length !== 6}>
              Verify and turn on
            </Button>
          </>
        )
      }
    >
      {step === 1 ? (
        <div className="flex flex-col items-center text-center">
          <FakeQrCode />
          <p className="mt-3 text-[12px] text-amber-700">
            Demo QR code: it can’t be scanned.
          </p>
          <p className="mt-3 text-[13px] text-muted">
            Or enter this key manually:
          </p>
          <code className="mt-1 rounded bg-slate-100 px-2.5 py-1 text-[14px] font-semibold tracking-wider">
            {SECRET}
          </code>
        </div>
      ) : (
        <form id={FORM_ID} onSubmit={handleVerify} noValidate>
          <TextField
            label="6-digit code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, ""));
              setError("");
            }}
            placeholder="123456"
            error={error}
            hint={error ? undefined : `Demo: enter ${DEMO_CODE}.`}
          />
        </form>
      )}
    </Modal>
  );
}
