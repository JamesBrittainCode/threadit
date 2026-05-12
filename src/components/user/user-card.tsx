import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ButtonLink } from "@/components/ui/button";

export async function UserCard({ userId }: { userId: string }) {
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("profiles")
    .select("id,username,display_name,karma")
    .eq("id", userId)
    .maybeSingle();
  const profile = data as unknown as null | { id: string; username: string; display_name: string | null; karma: number };

  if (!profile) return null;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-3 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{profile.display_name ?? profile.username}</p>
          <Link
            href={`/u/${profile.username}`}
            className="text-xs text-zinc-600 hover:underline dark:text-zinc-400"
          >
            u/{profile.username}
          </Link>
        </div>
        <div className="text-right">
          <div className="text-xs text-zinc-600 dark:text-zinc-400">Karma</div>
          <div className="text-sm font-semibold tabular-nums">{profile.karma.toLocaleString()}</div>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <ButtonLink href="/submit" className="flex-1">
          Create post
        </ButtonLink>
        <ButtonLink href="/settings" variant="secondary" className="flex-1">
          Edit profile
        </ButtonLink>
      </div>
    </div>
  );
}
