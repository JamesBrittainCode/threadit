import { Sidebar } from "@/components/shell/sidebar";
import { RightRail } from "@/components/shell/right-rail";
import { Feed } from "@/components/feed/feed";

export default function PopularPage() {
  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-3 py-4 md:grid-cols-[260px_1fr] lg:grid-cols-[260px_1fr_320px]">
      <aside className="hidden md:block">
        <Sidebar />
      </aside>
      <main className="min-w-0">
        <div className="mb-3">
          <h1 className="text-lg font-semibold tracking-tight">Popular</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Biggest posts across Threadit.</p>
        </div>
        <Feed scope="popular" sort="hot" />
      </main>
      <aside className="hidden lg:block">
        <RightRail />
      </aside>
    </div>
  );
}

