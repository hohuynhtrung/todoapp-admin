import { useState, type FormEvent } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { EyeIcon, EyeOffIcon, ShieldIcon } from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import TextField from "@/components/ui/TextField";
import RoleBadge from "@/components/users/RoleBadge";
import StatusBadge from "@/components/users/StatusBadge";
import { useAuth } from "@/contexts/auth-context";
import { DEMO_ACCOUNT_EMAILS, DEMO_PASSWORD } from "@/data/accounts.mock";
import { useUsers } from "@/hooks/useUsers";

export default function LoginPage() {
  const { user, signIn, endedReason } = useAuth();
  const { users } = useUsers();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Trang đang xem trước khi bị chuyển về đây (chỉ nhận đường dẫn nội bộ)
  const from = (location.state as { from?: string } | null)?.from;
  const destination =
    from && from.startsWith("/") && !from.startsWith("//") && from !== "/login"
      ? from
      : "/dashboard";

  // Đã đăng nhập (kể cả vừa đăng nhập xong) thì rời trang này
  if (user) return <Navigate to={destination} replace />;

  const demoUsers = DEMO_ACCOUNT_EMAILS.flatMap((e) => {
    const found = users.find((u) => u.email === e);
    return found ? [found] : [];
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setLoading(true);
    setError("");
    const result = await signIn(email, password);
    if (!result.ok) {
      setError(result.error);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-white">
            <ShieldIcon width={26} height={26} />
          </span>
          <h1 className="mt-4 text-[22px] font-bold tracking-tight">
            Sign in to Admin console
          </h1>
          <p className="mt-1 text-[14px] text-muted">
            Use your Todoapp admin account.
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
                aria-label={showPassword ? "Hide password" : "Show password"}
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

          <button
            type="submit"
            disabled={loading}
            className="flex h-10 w-full items-center justify-center rounded-lg bg-brand-500 text-[14px] font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {/* Chỉ để thử giao diện; sẽ bỏ khi nối API thật */}
        <section className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white/60 p-4">
          <h2 className="text-[13px] font-semibold">Demo accounts</h2>
          <p className="mt-0.5 text-[12px] text-muted">
            Password for all accounts:{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5">
              {DEMO_PASSWORD}
            </code>
          </p>
          <ul className="mt-3 divide-y divide-line">
            {demoUsers.map((u) => (
              <li key={u.id} className="flex items-center gap-3 py-2.5">
                <Avatar name={u.name} size="sm" />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-[14px] font-medium">{u.name}</p>
                  <p className="truncate text-[12px] text-muted">{u.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <RoleBadge role={u.role} />
                  {u.status !== "active" && <StatusBadge status={u.status} />}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(u.email);
                    setPassword(DEMO_PASSWORD);
                    setError("");
                  }}
                  className="shrink-0 text-[13px] font-medium text-brand-600 hover:underline"
                >
                  Use
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
