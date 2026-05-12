import { MarkdownPreview } from "@/components/posts/markdown-preview";
import { VoteButtons } from "@/components/posts/vote-buttons";
import { ReplyBox } from "@/components/comments/reply-box";
import type { CommentNode } from "@/lib/queries/comments";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";

export function CommentThread({
  comments,
  postId,
  opUsername
}: {
  comments: CommentNode[];
  postId: number;
  opUsername: string | null;
}) {
  return (
    <div className="space-y-3">
      <ReplyBox postId={postId} parentId={null} />
      <div className="space-y-3">
        {comments.map((c) => (
          <CommentItem key={c.id} node={c} postId={postId} opUsername={opUsername} />
        ))}
      </div>
    </div>
  );
}

function CommentItem({ node, postId, opUsername }: { node: CommentNode; postId: number; opUsername: string | null }) {
  const isOp = opUsername && node.profiles?.username === opUsername;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-3 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
      <div className="flex gap-3">
        <div className="pt-1">
          <VoteButtons kind="comment" id={node.id} initialScore={node.score} initialVote={node.viewer_vote} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
            <Link href={`/u/${node.profiles?.username ?? "unknown"}`} className="font-semibold hover:underline">
              u/{node.profiles?.username ?? "unknown"}
            </Link>
            {isOp ? <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">OP</span> : null}
            <span>•</span>
            <span>{formatDistanceToNowStrict(new Date(node.created_at), { addSuffix: true })}</span>
            <span>•</span>
            <Link href={`#comment-${node.id}`} className="hover:underline">
              Permalink
            </Link>
          </div>
          <div id={`comment-${node.id}`} className="mt-2 text-sm">
            <MarkdownPreview markdown={node.body} compact />
          </div>
          <div className="mt-3">
            <ReplyBox postId={postId} parentId={node.id} />
          </div>

          {node.children.length > 0 ? (
            <div className="mt-3 space-y-3 border-l border-zinc-200 pl-3 dark:border-zinc-800">
              {node.children.map((child) => (
                <CommentItem key={child.id} node={child} postId={postId} opUsername={opUsername} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

