import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function SearchPage({ searchParams }: { searchParams?: { q?: string } }) {
  const q = (searchParams?.q ?? "").trim();
  const supabase = createSupabaseServerClient();

  const [communities, profiles, posts] = q
    ? await Promise.all([
        supabase
          .from("communities")
          .select("id,slug,name,member_count")
          .or(`slug.ilike.%${q}%,name.ilike.%${q}%`)
          .limit(8),
        supabase.from("profiles").select("id,username,display_name,karma").ilike("username", `%${q}%`).limit(8),
        supabase.from("posts").select("id,title,created_at,score,communities:community_id(slug)").textSearch("search_document", q, { type: "plain" }).limit(10)
      ])
    : [
        { data: [] as any[] },
        { data: [] as any[] },
        { data: [] as any[] }
      ];

  return (
    <div className="mx-auto w-full max-w-4xl px-3 py-6">
      <h1 className="text-xl font-semibold tracking-tight">Search</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {q ? (
          <>
            Results for <span className="font-semibold text-zinc-900 dark:text-zinc-50">“{q}”</span>
          </>
        ) : (
          "Type a query in the search bar."
        )}
      </p>

      {q ? (
        <div className="mt-6 space-y-6">
          <section>
            <h2 className="text-sm font-semibold">Communities</h2>
            <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
              {(communities.data ?? []).map((c) => (
                <Link
                  key={c.id}
                  href={`/t/${c.slug}`}
                  className="rounded-xl border border-zinc-200 bg-white p-3 shadow-soft hover:bg-zinc-50 dark:border-zinc-900 dark:bg-zinc-950 dark:hover:bg-zinc-900/40"
                >
                  <div className="text-sm font-semibold">t/{c.slug}</div>
                  <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{c.member_count.toLocaleString()} members</div>
                  <div className="mt-1 text-sm text-zinc-700 dark:text-zinc-200">{c.name}</div>
                </Link>
              ))}
              {(communities.data ?? []).length === 0 ? (
                <div className="text-sm text-zinc-600 dark:text-zinc-400">No communities found.</div>
              ) : null}
            </div>
          </section>

          <section>
            <h2 className="text-sm font-semibold">Users</h2>
            <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
              {(profiles.data ?? []).map((p) => (
                <Link
                  key={p.id}
                  href={`/u/${p.username}`}
                  className="rounded-xl border border-zinc-200 bg-white p-3 shadow-soft hover:bg-zinc-50 dark:border-zinc-900 dark:bg-zinc-950 dark:hover:bg-zinc-900/40"
                >
                  <div className="text-sm font-semibold">u/{p.username}</div>
                  <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{p.karma.toLocaleString()} karma</div>
                  <div className="mt-1 text-sm text-zinc-700 dark:text-zinc-200">{p.display_name ?? p.username}</div>
                </Link>
              ))}
              {(profiles.data ?? []).length === 0 ? (
                <div className="text-sm text-zinc-600 dark:text-zinc-400">No users found.</div>
              ) : null}
            </div>
          </section>

          <section>
            <h2 className="text-sm font-semibold">Posts</h2>
            <div className="mt-2 space-y-2">
              {(posts.data ?? []).map((p) => (
                <Link
                  key={p.id}
                  href={`/t/${p.communities?.slug ?? "unknown"}/comments/${p.id}`}
                  className="block rounded-xl border border-zinc-200 bg-white p-3 shadow-soft hover:bg-zinc-50 dark:border-zinc-900 dark:bg-zinc-950 dark:hover:bg-zinc-900/40"
                >
                  <div className="text-xs text-zinc-600 dark:text-zinc-400">t/{p.communities?.slug ?? "unknown"}</div>
                  <div className="mt-1 text-sm font-semibold">{p.title}</div>
                  <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{p.score} score</div>
                </Link>
              ))}
              {(posts.data ?? []).length === 0 ? (
                <div className="text-sm text-zinc-600 dark:text-zinc-400">No posts found.</div>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

