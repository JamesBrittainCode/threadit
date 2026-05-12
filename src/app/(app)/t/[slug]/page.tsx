import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerUser } from "@/lib/supabase/auth";
import { Feed } from "@/components/feed/feed";
import { JoinButton } from "@/components/community/join-button";
import { ButtonLink } from "@/components/ui/button";

export default async function CommunityPage({ params }: { params: { slug: string } }) {
  const supabase = createSupabaseServerClient();
  const user = await getServerUser();

  const { data: community } = await supabase
    .from("communities")
    .select("id,slug,name,description,member_count,created_by")
    .eq("slug", params.slug)
    .maybeSingle();
  const c = community as unknown as null | {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    member_count: number;
    created_by: string;
  };

  if (!c) return notFound();

  const joined = user
    ? await supabase
        .from("community_members")
        .select("community_id")
        .eq("community_id", c.id)
        .eq("user_id", user.id)
        .maybeSingle()
    : null;

  const { data: rules } = await supabase
    .from("community_rules")
    .select("id,title,description,position")
    .eq("community_id", c.id)
    .order("position", { ascending: true })
    .limit(8);
  const ruleList =
    (rules ?? []) as unknown as { id: string; title: string; description: string | null; position: number }[];

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-3 py-4 md:grid-cols-[1fr_320px]">
      <main className="min-w-0">
        <div className="mb-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold tracking-tight">t/{c.slug}</h1>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{c.description ?? "No description yet."}</p>
              <p className="mt-2 text-xs text-zinc-500">{c.member_count.toLocaleString()} members</p>
            </div>
            <div className="flex items-center gap-2">
              <ButtonLink href={`/submit?c=${encodeURIComponent(c.slug)}`}>Create post</ButtonLink>
              <JoinButton communityId={c.id} initialJoined={Boolean(joined?.data)} />
            </div>
          </div>
        </div>
        <Feed scope="community" sort="hot" community={c.slug} />
      </main>

      <aside className="space-y-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
          <p className="text-sm font-semibold">About</p>
          <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-200">{c.description ?? "No description yet."}</p>
          <div className="mt-3 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
            <span>Members</span>
            <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">{c.member_count.toLocaleString()}</span>
          </div>
          <div className="mt-4">
            <ButtonLink href={`/submit?c=${encodeURIComponent(c.slug)}`} className="w-full">
              Create post
            </ButtonLink>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Rules</p>
            <Link href={`/t/${c.slug}/mod`} className="text-xs text-zinc-600 hover:underline dark:text-zinc-400">
              Mod tools
            </Link>
          </div>
          <ol className="mt-2 space-y-2 text-sm">
            {ruleList.length === 0 ? (
              <li className="text-zinc-600 dark:text-zinc-400">No rules yet.</li>
            ) : (
              ruleList.map((r, idx) => (
                <li key={r.id} className="rounded-md border border-zinc-200 p-2 text-sm dark:border-zinc-800">
                  <div className="font-medium">
                    {idx + 1}. {r.title}
                  </div>
                  {r.description ? <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{r.description}</div> : null}
                </li>
              ))
            )}
          </ol>
        </div>
      </aside>
    </div>
  );
}
