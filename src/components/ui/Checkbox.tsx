import { useEffect, useRef } from "react";

type Props = {
  checked: boolean;
  indeterminate?: boolean; // trạng thái "chọn một phần" của ô tick ở đầu bảng
  onChange: (checked: boolean) => void;
  label: string; // tên đọc cho trình đọc màn hình
  disabled?: boolean;
  title?: string;
};

export default function Checkbox({
  checked,
  indeterminate = false,
  onChange,
  label,
  disabled,
  title,
}: Props) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label={label}
      title={title}
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-brand-500 disabled:cursor-not-allowed disabled:opacity-40"
    />
  );
}
