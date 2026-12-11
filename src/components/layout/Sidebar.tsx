import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { ShieldIcon, XIcon } from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import { NAV_GROUPS } from "@/config/navigation";
import { useAuth } from "@/contexts/auth-context";

type Props = {
  open: boolean; // chỉ có nghĩa trên màn hình nhỏ (ngăn kéo)
  onClose: () => void;
};

const itemBase =
  "flex h-10 items-center gap-3 rounded-lg px-3 text-[14px] font-medium transition-colors";

export default function Sidebar({ open, onClose }: Props) {
  const { user, roleName, can } = useAuth();

  // Nhấn Esc để đóng ngăn kéo
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // Chỉ hiện các mục mà người đang đăng nhập có quyền xem; nhóm trống thì ẩn luôn
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !item.permission || can(item.permission),
    ),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-line bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white">
              <ShieldIcon width={20} height={20} />
            </span>
            <div className="leading-tight">
              <p className="text-[15px] font-bold">Todoapp</p>
              <p className="text-[12px] text-muted">Admin console</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-slate-100 lg:hidden"
          >
            <XIcon width={18} height={18} />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
          {groups.map((group) => (
            <div key={group.title} className="mb-5">
              <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {group.items.map(({ label, to, icon: Icon }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `${itemBase} ${
                          isActive
                            ? "bg-brand-50 text-brand-700"
                            : "text-slate-600 hover:bg-slate-100 hover:text-ink"
                        }`
                      }
                    >
                      <Icon width={20} height={20} />
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {user && (
          <div className="shrink-0 border-t border-line p-3">
            <div className="flex items-center gap-3 rounded-lg p-2">
              <Avatar name={user.name} />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[14px] font-semibold">
                  {user.name}
                </p>
                <p className="truncate text-[12px] text-muted">{roleName}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
