import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/supabase/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CreatePostForm } from "@/components/posts/create-post-form";

export default async function SubmitPage() {
  const user = await getServerUser();
  if (!user) redirect("/login");

  const supabase = createSupabaseServerClient();
  const { data: memberships } = await supabase
    .from("community_members")
    .select("communities:community_id(slug,name)")
    .eq("user_id", user.id)
    .limit(50);
  const rows = (memberships ?? []) as unknown as { communities: { slug: string; name: string } | null }[];

  const communities =
    rows
      .map((m) => m.communities)
      .filter(Boolean)
      .map((c) => c as { slug: string; name: string }) ?? [];

  if (communities.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-3 py-8">
        <h1 className="text-xl font-semibold tracking-tight">Create a post</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          You need to join a community first.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-3 py-6">
      <h1 className="text-xl font-semibold tracking-tight">Create a post</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Share something with the community.</p>
      <div className="mt-6">
        <CreatePostForm communities={communities} />
      </div>
    </div>
  );
}
