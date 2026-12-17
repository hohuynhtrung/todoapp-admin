import { useId, type TextareaHTMLAttributes } from "react";

type Props = {
  label: string;
  error?: string;
  hint?: string;
} & TextareaHTMLAttributes<HTMLTextAreaElement>;

export default function TextAreaField({
  label,
  error,
  hint,
  id,
  className = "",
  ...rest
}: Props) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <div>
      <label htmlFor={fieldId} className="mb-1.5 block text-[13px] font-medium">
        {label}
      </label>
      <textarea
        id={fieldId}
        aria-invalid={Boolean(error)}
        className={`w-full resize-none rounded-lg border bg-white px-3 py-2 text-[14px] outline-none placeholder:text-muted focus:border-brand-500 ${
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
