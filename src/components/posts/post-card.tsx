import Link from "next/link";
import { MessageSquare, Bookmark } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import type { FeedPost } from "@/lib/queries/posts";
import { VoteButtons } from "@/components/posts/vote-buttons";
import { SaveButton } from "@/components/posts/save-button";
import { MarkdownPreview } from "@/components/posts/markdown-preview";

export function PostCard({ post }: { post: FeedPost }) {
  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-3 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
      <div className="flex gap-3">
        <div className="pt-1">
          <VoteButtons kind="post" id={post.id} initialScore={post.score} initialVote={post.viewer_vote} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
            <Link href={`/t/${post.communities?.slug ?? "unknown"}`} className="font-semibold hover:underline">
              t/{post.communities?.slug ?? "unknown"}
            </Link>
            <span>•</span>
            <Link href={`/u/${post.profiles?.username ?? "unknown"}`} className="hover:underline">
              u/{post.profiles?.username ?? "unknown"}
            </Link>
            <span>•</span>
            <span>{formatDistanceToNowStrict(new Date(post.created_at), { addSuffix: true })}</span>
            {post.is_nsfw ? <span className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">NSFW</span> : null}
            {post.is_spoiler ? <span className="rounded bg-zinc-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">Spoiler</span> : null}
          </div>

          <h2 className="mt-1 truncate text-base font-semibold tracking-tight">
            <Link href={`/t/${post.communities?.slug ?? "unknown"}/comments/${post.id}`} className="hover:underline">
              {post.title}
            </Link>
          </h2>

          {post.type === "link" && post.url ? (
            <Link
              href={post.url}
              target="_blank"
              className="mt-1 block truncate text-sm text-blue-600 hover:underline dark:text-blue-400"
            >
              {post.url}
            </Link>
          ) : null}

          {post.body ? (
            <div className="mt-2 line-clamp-4 text-sm text-zinc-800 dark:text-zinc-200">
              <MarkdownPreview markdown={post.body} compact />
            </div>
          ) : null}

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
              <Link
                href={`/t/${post.communities?.slug ?? "unknown"}/comments/${post.id}`}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                <MessageSquare className="h-4 w-4" />
                {post.comment_count} comments
              </Link>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1">
                <Bookmark className="h-4 w-4" />
                Save
              </span>
            </div>
            <SaveButton postId={post.id} initialSaved={post.viewer_saved} />
          </div>
        </div>
      </div>
    </article>
  );
}

