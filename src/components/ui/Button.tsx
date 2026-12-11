import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = {
  variant?: "primary" | "secondary" | "danger";
  icon?: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>;

const VARIANTS = {
  primary: "bg-brand-500 text-white hover:bg-brand-600",
  secondary: "border border-line bg-white text-ink hover:bg-slate-50",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
} as const;

export default function Button({
  variant = "primary",
  icon,
  children,
  className = "",
  type = "button",
  ...rest
}: Props) {
  return (
    <button
      type={type}
      className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
