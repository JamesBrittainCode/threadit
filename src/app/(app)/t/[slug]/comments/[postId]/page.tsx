import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerUser } from "@/lib/supabase/auth";
import { VoteButtons } from "@/components/posts/vote-buttons";
import { SaveButton } from "@/components/posts/save-button";
import { MarkdownPreview } from "@/components/posts/markdown-preview";
import { CommentThread } from "@/components/comments/comment-thread";
import { getPostComments } from "@/lib/queries/comments";
import { formatDistanceToNowStrict } from "date-fns";
import { ModActionMenu } from "@/components/mod/mod-action-menu";

export default async function PostDetailPage({ params }: { params: { slug: string; postId: string } }) {
  const postId = Number(params.postId);
  if (!Number.isFinite(postId)) return notFound();

  const supabase = createSupabaseServerClient();
  const user = await getServerUser();

  const { data: post } = await supabase
    .from("posts")
    .select(
      "id,community_id,author_id,type,title,body,url,image_path,is_nsfw,is_spoiler,is_locked,is_removed,pinned_at,created_at,score,comment_count,communities:community_id(slug,name),profiles:author_id(username,display_name)"
    )
    .eq("id", postId)
    .maybeSingle();
  const postRow = post as unknown as
    | null
    | {
        id: number;
        community_id: string;
        author_id: string;
        type: string;
        title: string;
        body: string | null;
        url: string | null;
        image_path: string | null;
        is_nsfw: boolean;
        is_spoiler: boolean;
        is_locked: boolean;
        is_removed: boolean;
        pinned_at: string | null;
        created_at: string;
        score: number;
        comment_count: number;
        communities: { slug: string; name: string } | null;
        profiles: { username: string; display_name: string | null } | null;
      };

  if (!postRow || postRow.communities?.slug !== params.slug) return notFound();

  const viewerId = user?.id ?? null;
  const [{ data: vote }, { data: saved }] = viewerId
    ? await Promise.all([
        supabase.from("post_votes").select("value").eq("post_id", postId).eq("user_id", viewerId).maybeSingle(),
        supabase.from("saved_items").select("post_id").eq("post_id", postId).eq("user_id", viewerId).maybeSingle()
      ])
    : [{ data: null }, { data: null }];
  const voteValue = ((vote as unknown as { value?: -1 | 1 } | null)?.value ?? 0) as -1 | 0 | 1;
  const isSaved = Boolean(saved);

  const comments = await getPostComments({ postId, viewerId });

  const { data: isMod } = viewerId
    ? await supabase
        .from("community_roles")
        .select("role")
        .eq("community_id", postRow.community_id)
        .eq("user_id", viewerId)
        .maybeSingle()
    : { data: null as any };

  return (
    <div className="mx-auto w-full max-w-4xl px-3 py-4">
        <div className="mb-3 text-xs text-zinc-600 dark:text-zinc-400">
          <Link href={`/t/${params.slug}`} className="hover:underline">
            t/{params.slug}
          </Link>{" "}
          <span>•</span>{" "}
        <Link href={`/u/${postRow.profiles?.username ?? "unknown"}`} className="hover:underline">
          u/{postRow.profiles?.username ?? "unknown"}
        </Link>{" "}
        <span>•</span> <span>{formatDistanceToNowStrict(new Date(postRow.created_at), { addSuffix: true })}</span>
      </div>

      <article className="rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
        <div className="flex gap-3">
          <div className="pt-1">
            <VoteButtons
              kind="post"
              id={postRow.id}
              initialScore={postRow.score}
              initialVote={voteValue}
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold tracking-tight">{postRow.title}</h1>
            {postRow.type === "link" && postRow.url ? (
              <Link href={postRow.url} target="_blank" className="mt-2 block truncate text-sm text-blue-600 hover:underline dark:text-blue-400">
                {postRow.url}
              </Link>
            ) : null}
            {postRow.body ? (
              <div className="mt-4 text-sm">
                <MarkdownPreview markdown={postRow.body} />
              </div>
            ) : null}
            <div className="mt-4 flex items-center justify-end">
              {isMod ? (
                <ModActionMenu
                  postId={postRow.id}
                  initialLocked={postRow.is_locked}
                  initialRemoved={postRow.is_removed}
                  initialPinned={Boolean(postRow.pinned_at)}
                />
              ) : null}
              <SaveButton postId={postRow.id} initialSaved={isSaved} />
            </div>
          </div>
        </div>
      </article>

      <div className="mt-6">
        <h2 className="text-sm font-semibold">Comments ({postRow.comment_count})</h2>
        <div className="mt-3">
          <CommentThread comments={comments} postId={postRow.id} opUsername={postRow.profiles?.username ?? null} />
        </div>
      </div>
    </div>
  );
}
