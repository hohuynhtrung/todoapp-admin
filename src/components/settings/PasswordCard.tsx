import { useState, type FormEvent } from "react";
import { CheckIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import TextField from "@/components/ui/TextField";
import { useSettings } from "@/contexts/settings-context";
import { useToast } from "@/contexts/toast-context";
import {
  passwordChecks,
  passwordProblem,
  passwordStrength,
} from "@/utils/password";
import { getErrorMessage } from "@/api/errors";
import { meApi } from "@/api/endpoints";

const BAR_COLORS = [
  "bg-slate-200",
  "bg-rose-500",
  "bg-amber-400",
  "bg-sky-500",
  "bg-emerald-500",
];

export default function PasswordCard() {
  const { settings } = useSettings();
  const { toast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const checks = passwordChecks(next, settings);
  const strength = passwordStrength(next);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!current || !next || !confirm) {
      setError("Fill in all three fields.");
      return;
    }
    if (next !== confirm) {
      setError("The new passwords don’t match.");
      return;
    }
    const problem = passwordProblem(next, settings);
    if (problem) {
      setError(problem);
      return;
    }

    setSaving(true);
    setError("");
    try {
      await meApi.changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      toast("Password changed. Other devices were signed out.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const clearError = () => setError("");

  return (
    <Card
      title="Password"
      description="Choose a strong password you don’t use anywhere else."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextField
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => {
            setCurrent(e.target.value);
            clearError();
          }}
        />

        <div>
          <TextField
            label="New password"
            type="password"
            autoComplete="new-password"
            value={next}
            onChange={(e) => {
              setNext(e.target.value);
              clearError();
            }}
          />
          {next && (
            <>
              <div className="mt-2 flex gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${i <= strength.score ? BAR_COLORS[strength.score] : "bg-slate-200"}`}
                  />
                ))}
              </div>
              <p className="mt-1 text-[12px] text-muted">
                Strength: {strength.label}
              </p>
            </>
          )}
          <ul className="mt-2 space-y-1">
            {checks.map((c) => (
              <li
                key={c.id}
                className={`flex items-center gap-2 text-[13px] ${c.ok ? "text-emerald-700" : "text-muted"}`}
              >
                {c.ok ? (
                  <CheckIcon width={14} height={14} />
                ) : (
                  <span className="h-3.5 w-3.5 rounded-full border border-slate-300" />
                )}
                {c.label}
              </li>
            ))}
          </ul>
        </div>

        <TextField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            clearError();
          }}
        />

        {error && (
          <p role="alert" className="text-[13px] text-rose-600">
            {error}
          </p>
        )}
        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Change password"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
