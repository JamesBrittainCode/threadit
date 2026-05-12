import Link from "next/link";
import { SidebarSheet } from "@/components/shell/sidebar-sheet";
import { SearchBar } from "@/components/search/search-bar";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { UserMenu } from "@/components/shell/user-menu";

export async function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-900 dark:bg-zinc-950/70">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-3">
        <SidebarSheet />
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950">
            T
          </span>
          <span className="hidden sm:inline">Threadit</span>
        </Link>
        <div className="flex-1">
          <SearchBar />
        </div>
        <div className="flex items-center gap-1.5">
          <NotificationBell />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

