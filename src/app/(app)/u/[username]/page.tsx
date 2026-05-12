import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function UserProfilePage({ params }: { params: { username: string } }) {
  const supabase = createSupabaseServerClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id,username,display_name,bio,karma,cake_day,is_profile_public")
    .eq("username", params.username)
    .maybeSingle();
  const p = profile as unknown as null | {
    id: string;
    username: string;
    display_name: string | null;
    bio: string | null;
    karma: number;
    cake_day: string;
    is_profile_public: boolean;
  };
  if (!p) return notFound();

  const { data: posts } = await supabase
    .from("posts")
    .select("id,title,created_at,score,communities:community_id(slug)")
    .eq("author_id", p.id)
    .order("created_at", { ascending: false })
    .limit(20);
  const postList =
    (posts ?? []) as unknown as { id: number; title: string; created_at: string; score: number; communities: { slug: string } | null }[];

  const { data: comments } = await supabase
    .from("comments")
    .select("id,post_id,created_at,score,posts:post_id(title,communities:community_id(slug))")
    .eq("author_id", p.id)
    .order("created_at", { ascending: false })
    .limit(20);
  const commentList =
    (comments ?? []) as unknown as {
      id: number;
      post_id: number;
      created_at: string;
      score: number;
      posts: { title: string; communities: { slug: string } | null } | null;
    }[];

  return (
    <div className="mx-auto w-full max-w-4xl px-3 py-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight">{p.display_name ?? p.username}</h1>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">u/{p.username}</div>
            {p.bio ? <div className="mt-3 text-sm text-zinc-700 dark:text-zinc-200">{p.bio}</div> : null}
          </div>
          <div className="text-right">
            <div className="text-xs text-zinc-600 dark:text-zinc-400">Karma</div>
            <div className="text-lg font-semibold tabular-nums">{p.karma.toLocaleString()}</div>
            <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">Cake day: {p.cake_day}</div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <section>
          <h2 className="text-sm font-semibold">Posts</h2>
          <div className="mt-2 space-y-2">
            {postList.map((post) => (
              <Link
                key={post.id}
                href={`/t/${post.communities?.slug ?? "unknown"}/comments/${post.id}`}
                className="block rounded-xl border border-zinc-200 bg-white p-3 shadow-soft hover:bg-zinc-50 dark:border-zinc-900 dark:bg-zinc-950 dark:hover:bg-zinc-900/40"
              >
                <div className="text-xs text-zinc-600 dark:text-zinc-400">t/{post.communities?.slug ?? "unknown"}</div>
                <div className="mt-1 text-sm font-semibold">{post.title}</div>
                <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{post.score} score</div>
              </Link>
            ))}
            {postList.length === 0 ? <div className="text-sm text-zinc-600 dark:text-zinc-400">No posts yet.</div> : null}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold">Comments</h2>
          <div className="mt-2 space-y-2">
            {commentList.map((c) => (
              <Link
                key={c.id}
                href={`/t/${c.posts?.communities?.slug ?? "unknown"}/comments/${c.post_id}#comment-${c.id}`}
                className="block rounded-xl border border-zinc-200 bg-white p-3 shadow-soft hover:bg-zinc-50 dark:border-zinc-900 dark:bg-zinc-950 dark:hover:bg-zinc-900/40"
              >
                <div className="text-xs text-zinc-600 dark:text-zinc-400">t/{c.posts?.communities?.slug ?? "unknown"}</div>
                <div className="mt-1 line-clamp-2 text-sm font-semibold">{c.posts?.title ?? "Comment"}</div>
                <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{c.score} score</div>
              </Link>
            ))}
            {commentList.length === 0 ? <div className="text-sm text-zinc-600 dark:text-zinc-400">No comments yet.</div> : null}
          </div>
        </section>
      </div>
    </div>
  );
}
