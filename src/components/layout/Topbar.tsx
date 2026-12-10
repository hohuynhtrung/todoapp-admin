import { BellIcon, MenuIcon, SearchIcon } from "@/components/icons";
import UserMenu from "./UserMenu";

export default function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-white px-4 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
      >
        <MenuIcon />
      </button>

      <div className="relative hidden max-w-md flex-1 sm:block">
        <SearchIcon
          width={18}
          height={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          placeholder="Search users, roles, logs..."
          aria-label="Search"
          className="h-10 w-full rounded-lg border border-line bg-surface pl-10 pr-3 text-[14px] outline-none placeholder:text-muted focus:border-brand-500 focus:bg-white"
        />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
        >
          <BellIcon />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-white" />
        </button>
        <UserMenu />
      </div>
    </header>
  );
}
