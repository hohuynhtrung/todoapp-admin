import { useState, type FormEvent } from "react";
import { Navigate, useLocation } from "react-router-dom";
import Splash from "@/components/auth/Splash";
import { EyeIcon, EyeOffIcon, ShieldIcon } from "@/components/icons";
import TextField from "@/components/ui/TextField";
import { useAuth } from "@/contexts/auth-context";

export default function LoginPage() {
  const { status, user, signIn, verifyTwoFactor, endedReason } = useAuth();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mfaToken, setMfaToken] = useState<string | null>(null); // có giá trị = đang ở bước nhập mã 2FA
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (status === "loading") return <Splash />;

  // Trang đang xem trước khi bị chuyển về đây (chỉ nhận đường dẫn nội bộ)
  const from = (location.state as { from?: string } | null)?.from;
  const destination =
    from && from.startsWith("/") && !from.startsWith("//") && from !== "/login"
      ? from
      : "/dashboard";
  if (user) return <Navigate to={destination} replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (mfaToken) {
      if (code.length !== 6) {
        setError("Enter the 6-digit code.");
        return;
      }
      setLoading(true);
      const result = await verifyTwoFactor(mfaToken, code);
      if (!result.ok) {
        setError(result.error);
        setLoading(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setLoading(true);
    const outcome = await signIn(email, password);
    if (outcome.status === "mfa") {
      setMfaToken(outcome.mfaToken);
      setLoading(false);
    } else if (outcome.status === "error") {
      setError(outcome.error);
      setLoading(false);
    }
  };

  const backToSignIn = () => {
    setMfaToken(null);
    setCode("");
    setError("");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-white">
            <ShieldIcon width={26} height={26} />
          </span>
          <h1 className="mt-4 text-[22px] font-bold tracking-tight">
            {mfaToken
              ? "Two-factor authentication"
              : "Sign in to Admin console"}
          </h1>
          <p className="mt-1 text-[14px] text-muted">
            {mfaToken
              ? "Enter the 6-digit code from your authenticator app."
              : "Use your Todoapp admin account."}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-xl border border-line bg-white p-6 shadow-sm"
        >
          {endedReason && !error && (
            <div
              role="status"
              className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[13px] text-amber-800"
            >
              {endedReason}
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[13px] text-rose-700"
            >
              {error}
            </div>
          )}

          {mfaToken ? (
            <TextField
              label="Authentication code"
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
            />
          ) : (
            <>
              <TextField
                label="Email"
                type="email"
                autoComplete="username"
                autoFocus
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="name@company.com"
              />
              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-[13px] font-medium"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    className="h-10 w-full rounded-lg border border-line bg-white pl-3 pr-11 text-[14px] outline-none focus:border-brand-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:bg-slate-100"
                  >
                    {showPassword ? (
                      <EyeOffIcon width={18} height={18} />
                    ) : (
                      <EyeIcon width={18} height={18} />
                    )}
                  </button>
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-10 w-full items-center justify-center rounded-lg bg-brand-500 text-[14px] font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : mfaToken ? "Verify" : "Sign in"}
          </button>

          {mfaToken && (
            <button
              type="button"
              onClick={backToSignIn}
              className="w-full text-center text-[13px] font-medium text-brand-600 hover:underline"
            >
              Back to sign in
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
