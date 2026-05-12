import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CommunityCard } from "@/components/community/community-card";

export async function RightRail() {
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("communities")
    .select("id,slug,name,member_count")
    .order("member_count", { ascending: false })
    .limit(6);
  const list =
    (data ?? []) as unknown as { id: string; slug: string; name: string; member_count: number }[];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-200 bg-white p-3 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
        <p className="text-sm font-semibold">Trending communities</p>
        <div className="mt-2 space-y-1.5">
          {list.map((c) => (
            <CommunityCard key={c.id} community={c} compact />
          ))}
        </div>
        <Link href="/communities" className="mt-3 inline-block text-xs text-zinc-600 hover:underline dark:text-zinc-400">
          Explore communities
        </Link>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-600 shadow-soft dark:border-zinc-900 dark:bg-zinc-950 dark:text-zinc-400">
        <p>
          Threadit is a demo full-stack app built with Next.js + Supabase. Customize it and ship your own community platform.
        </p>
      </div>
    </div>
  );
}
