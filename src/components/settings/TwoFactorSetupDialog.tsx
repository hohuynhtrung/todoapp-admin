import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { getErrorMessage } from "@/api/errors";
import { meApi } from "@/api/endpoints";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Spinner from "@/components/ui/Spinner";
import TextField from "@/components/ui/TextField";
import type { Me } from "@/types/api";

const FORM_ID = "two-factor-form";

type Props = { onClose: () => void; onVerified: (user: Me) => void };

export default function TwoFactorSetupDialog({ onClose, onVerified }: Props) {
  const [setup, setSetup] = useState<{
    secret: string;
    otpauthUrl: string;
  } | null>(null);
  const [loadError, setLoadError] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const started = useRef(false);

  // Xin khóa bí mật đúng MỘT lần khi mở hộp thoại (gọi hai lần sẽ tạo hai khóa khác nhau)
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    meApi
      .startTwoFactorSetup()
      .then(setSetup)
      .catch((err) => setLoadError(getErrorMessage(err)));
  }, []);

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const { user } = await meApi.enableTwoFactor(code);
      onVerified(user);
    } catch (err) {
      setError(getErrorMessage(err));
      setVerifying(false);
    }
  };

  // Khóa chia nhóm 4 ký tự cho dễ nhập tay
  const readableSecret = setup?.secret.match(/.{1,4}/g)?.join(" ") ?? "";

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
            <Button disabled={!setup} onClick={() => setStep(2)}>
              Next
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              type="submit"
              form={FORM_ID}
              disabled={code.length !== 6 || verifying}
            >
              {verifying ? "Verifying..." : "Verify and turn on"}
            </Button>
          </>
        )
      }
    >
      {step === 1 ? (
        loadError ? (
          <p role="alert" className="text-[14px] text-rose-600">
            {loadError}
          </p>
        ) : !setup ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="rounded-lg border border-line bg-white p-3">
              <QRCodeSVG value={setup.otpauthUrl} size={168} />
            </div>
            <p className="mt-3 text-[13px] text-muted">
              Or enter this key manually:
            </p>
            <code className="mt-1 rounded bg-slate-100 px-2.5 py-1 text-[14px] font-semibold tracking-wider">
              {readableSecret}
            </code>
          </div>
        )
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
          />
        </form>
      )}
    </Modal>
  );
}
