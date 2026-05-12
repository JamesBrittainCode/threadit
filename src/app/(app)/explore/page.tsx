import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function ExplorePage() {
  const supabase = createSupabaseServerClient();
  const { data: communities } = await supabase
    .from("communities")
    .select("id,slug,name,member_count,description")
    .order("member_count", { ascending: false })
    .limit(30);
  const list =
    (communities ?? []) as unknown as {
      id: string;
      slug: string;
      name: string;
      member_count: number;
      description: string | null;
    }[];

  return (
    <div className="mx-auto w-full max-w-4xl px-3 py-6">
      <h1 className="text-xl font-semibold tracking-tight">Explore</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Discover communities you might like.</p>
      <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
        {list.map((c) => (
          <Link
            key={c.id}
            href={`/t/${c.slug}`}
            className="rounded-xl border border-zinc-200 bg-white p-4 shadow-soft hover:bg-zinc-50 dark:border-zinc-900 dark:bg-zinc-950 dark:hover:bg-zinc-900/40"
          >
            <div className="text-sm font-semibold">t/{c.slug}</div>
            <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{c.member_count.toLocaleString()} members</div>
            <div className="mt-2 line-clamp-3 text-sm text-zinc-700 dark:text-zinc-200">{c.description ?? c.name}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
