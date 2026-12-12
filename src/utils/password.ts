import type { SystemSettings } from "@/types/settings";

export type PasswordPolicy = Pick<
  SystemSettings,
  "passwordMinLength" | "passwordRequireNumber" | "passwordRequireSymbol"
>;

// Các điều kiện theo chính sách hiện tại
export function passwordChecks(password: string, policy: PasswordPolicy) {
  return [
    {
      id: "length",
      label: `At least ${policy.passwordMinLength} characters`,
      ok: password.length >= policy.passwordMinLength,
    },
    {
      id: "case",
      label: "Upper and lower case letters",
      ok: /[a-z]/.test(password) && /[A-Z]/.test(password),
    },
    ...(policy.passwordRequireNumber
      ? [
          {
            id: "number",
            label: "At least one number",
            ok: /\d/.test(password),
          },
        ]
      : []),
    ...(policy.passwordRequireSymbol
      ? [
          {
            id: "symbol",
            label: "At least one symbol",
            ok: /[^A-Za-z0-9]/.test(password),
          },
        ]
      : []),
  ];
}

// Điều kiện đầu tiên chưa đạt (null nếu đạt hết)
export function passwordProblem(password: string, policy: PasswordPolicy) {
  const failed = passwordChecks(password, policy).find((c) => !c.ok);
  return failed ? `Password must have: ${failed.label.toLowerCase()}.` : null;
}

// Độ mạnh để hiện thanh đo (chỉ mang tính gợi ý)
export function passwordStrength(password: string): {
  score: number;
  label: string;
} {
  if (!password) return { score: 0, label: "" };
  const points = [
    password.length >= 8,
    password.length >= 12,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const score = Math.min(points, 4);
  return { score, label: ["", "Weak", "Fair", "Good", "Strong"][score] };
}
