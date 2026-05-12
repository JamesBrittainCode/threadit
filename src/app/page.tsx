import { Sidebar } from "@/components/shell/sidebar";
import { RightRail } from "@/components/shell/right-rail";
import { Feed } from "@/components/feed/feed";
import { FeedSorter } from "@/components/feed/feed-sorter";
import { getServerUser } from "@/lib/supabase/auth";

export default async function HomePage({
  searchParams
}: {
  searchParams?: { sort?: string };
}) {
  const user = await getServerUser();
  const sort = searchParams?.sort ?? (user ? "home" : "hot");

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-3 py-4 md:grid-cols-[260px_1fr] lg:grid-cols-[260px_1fr_320px]">
      <aside className="hidden md:block">
        <Sidebar />
      </aside>
      <main className="min-w-0">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Home</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {user ? "From your communities and beyond." : "Trending discussions across Threadit."}
            </p>
          </div>
          <FeedSorter value={sort} />
        </div>
        <Feed scope="home" sort={sort} />
      </main>
      <aside className="hidden lg:block">
        <RightRail />
      </aside>
    </div>
  );
}

