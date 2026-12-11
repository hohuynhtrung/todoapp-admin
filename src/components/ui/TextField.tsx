import { useId, type InputHTMLAttributes } from "react";

type Props = {
  label: string;
  error?: string;
  hint?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export default function TextField({
  label,
  error,
  hint,
  id,
  className = "",
  ...rest
}: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-[13px] font-medium">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`h-10 w-full rounded-lg border bg-white px-3 text-[14px] outline-none placeholder:text-muted focus:border-brand-500 ${
          error ? "border-rose-500" : "border-line"
        } ${className}`}
        {...rest}
      />
      {error ? (
        <p role="alert" className="mt-1 text-[12px] text-rose-600">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-[12px] text-muted">{hint}</p>
      )}
    </div>
  );
}
