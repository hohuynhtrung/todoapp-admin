import type { RoleColor } from "@/types/role";

export const SUPER_ADMIN_ROLE_ID = "super_admin";

// Bảng màu cho vai trò (không có màu đỏ cảnh báo vì dành cho hành động nguy hiểm)
export const ROLE_COLORS: {
  value: RoleColor;
  label: string;
  swatch: string;
}[] = [
  { value: "brand", label: "Red", swatch: "bg-brand-500" },
  { value: "orange", label: "Orange", swatch: "bg-orange-500" },
  { value: "warning", label: "Amber", swatch: "bg-amber-400" },
  { value: "success", label: "Green", swatch: "bg-emerald-500" },
  { value: "info", label: "Blue", swatch: "bg-sky-500" },
  { value: "violet", label: "Violet", swatch: "bg-violet-500" },
  { value: "neutral", label: "Gray", swatch: "bg-slate-400" },
];

export const roleSwatch = (color: RoleColor) =>
  ROLE_COLORS.find((c) => c.value === color)?.swatch ?? "bg-slate-400";
