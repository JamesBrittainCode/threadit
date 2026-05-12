import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerUser } from "@/lib/supabase/auth";
import { NavLinks } from "@/components/shell/sidebar-links";
import { UserCard } from "@/components/user/user-card";
import { CommunityCard } from "@/components/community/community-card";
import { ButtonLink } from "@/components/ui/button";

export async function Sidebar() {
  const user = await getServerUser();
  const supabase = createSupabaseServerClient();

  const joined = user
    ? await supabase
        .from("community_members")
        .select("communities:community_id(id, slug, name, member_count)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(8)
    : null;
  const joinedRows =
    (joined?.data ?? []) as unknown as { communities: { id: string; slug: string; name: string; member_count: number } | null }[];

  const joinedCommunities =
    joinedRows
      .map((row) => row.communities)
      .filter(Boolean)
      .map((c) => c as { id: string; slug: string; name: string; member_count: number }) ?? [];

  return (
    <div className="space-y-4">
      <nav className="rounded-xl border border-zinc-200 bg-white p-3 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
        <NavLinks />
        <div className="mt-3">
          <ButtonLink href="/t/create" className="w-full">
            Create community
          </ButtonLink>
        </div>
      </nav>

      {user ? (
        <UserCard userId={user.id} />
      ) : (
        <div className="rounded-xl border border-zinc-200 bg-white p-3 text-sm shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
          <p className="font-medium">Join the conversation</p>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">Log in to vote, comment, and post.</p>
          <div className="mt-3 flex gap-2">
            <ButtonLink href="/login" variant="secondary" className="flex-1">
              Log in
            </ButtonLink>
            <ButtonLink href="/signup" className="flex-1">
              Sign up
            </ButtonLink>
          </div>
        </div>
      )}

      {user && joinedCommunities.length > 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-3 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold">Your communities</p>
            <Link href="/communities" className="text-xs text-zinc-600 hover:underline dark:text-zinc-400">
              View all
            </Link>
          </div>
          <div className="space-y-1.5">
            {joinedCommunities.map((c) => (
              <CommunityCard key={c.id} community={c} compact />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
