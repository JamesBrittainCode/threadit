import { createSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function CommunitiesPage() {
  const supabase = createSupabaseServerClient();
  const { data: communities } = await supabase
    .from("communities")
    .select("id,slug,name,member_count,description")
    .order("member_count", { ascending: false })
    .limit(200);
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
      <h1 className="text-xl font-semibold tracking-tight">Communities</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Browse all communities.</p>
      <div className="mt-6 space-y-2">
        {list.map((c) => (
          <Link
            key={c.id}
            href={`/t/${c.slug}`}
            className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-soft hover:bg-zinc-50 dark:border-zinc-900 dark:bg-zinc-950 dark:hover:bg-zinc-900/40"
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">t/{c.slug}</div>
              <div className="mt-1 line-clamp-1 text-sm text-zinc-700 dark:text-zinc-200">{c.name}</div>
              <div className="mt-1 line-clamp-1 text-xs text-zinc-600 dark:text-zinc-400">{c.description ?? ""}</div>
            </div>
            <div className="text-xs text-zinc-600 dark:text-zinc-400">{c.member_count.toLocaleString()}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
