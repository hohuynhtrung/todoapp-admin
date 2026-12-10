import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDownIcon, LogoutIcon, SettingsIcon } from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import { CURRENT_ADMIN } from "@/data/current-admin";
import { useDismiss } from "@/hooks/useDismiss";

export default function UserMenu() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss<HTMLDivElement>(open, close);

  const item =
    "flex h-10 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[14px] hover:bg-slate-100";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg p-1.5 pr-2 hover:bg-slate-100"
      >
        <Avatar name={CURRENT_ADMIN.name} size="sm" />
        <span className="hidden text-[14px] font-medium sm:block">
          {CURRENT_ADMIN.name}
        </span>
        <ChevronDownIcon width={16} height={16} className="text-muted" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-line bg-white p-1.5 shadow-lg"
        >
          <div className="border-b border-line px-2.5 pb-2.5 pt-1.5">
            <p className="text-[14px] font-semibold">{CURRENT_ADMIN.name}</p>
            <p className="truncate text-[12px] text-muted">
              {CURRENT_ADMIN.email}
            </p>
          </div>
          <div className="pt-1.5">
            <Link
              to="/settings"
              role="menuitem"
              onClick={close}
              className={item}
            >
              <SettingsIcon width={18} height={18} className="text-muted" />
              Settings
            </Link>
            {/* Bước 5 sẽ nối nút này với đăng xuất thật */}
            <button
              type="button"
              role="menuitem"
              onClick={close}
              className={item}
            >
              <LogoutIcon width={18} height={18} className="text-muted" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
