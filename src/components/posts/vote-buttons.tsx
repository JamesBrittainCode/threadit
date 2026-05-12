"use client";

import * as React from "react";
import { ArrowBigDown, ArrowBigUp } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { toast } from "sonner";

export function VoteButtons({
  kind,
  id,
  initialScore,
  initialVote
}: {
  kind: "post" | "comment";
  id: number;
  initialScore: number;
  initialVote: -1 | 0 | 1;
}) {
  const [vote, setVote] = React.useState<-1 | 0 | 1>(initialVote);
  const [score, setScore] = React.useState(initialScore);
  const [pending, startTransition] = React.useTransition();

  const apply = (next: -1 | 0 | 1) => {
    const prev = vote;
    const nextVote = prev === next ? 0 : next;
    const delta = nextVote - prev;
    setVote(nextVote);
    setScore((s) => s + delta);

    startTransition(async () => {
      const res = await fetch(`/api/votes/${kind}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(kind === "post" ? { postId: id, value: nextVote } : { commentId: id, value: nextVote })
      });
      if (!res.ok) {
        setVote(prev);
        setScore((s) => s - delta);
        toast.error("Could not vote", { description: "Please try again." });
      }
    });
  };

  return (
    <div className="flex items-center gap-1">
      <button
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-zinc-100 disabled:opacity-60 dark:hover:bg-zinc-900",
          vote === 1 ? "text-emerald-600" : "text-zinc-600 dark:text-zinc-300"
        )}
        onClick={() => apply(1)}
        disabled={pending}
        aria-label="Upvote"
      >
        <ArrowBigUp className="h-5 w-5" />
      </button>
      <div className="min-w-[28px] text-center text-sm font-semibold tabular-nums">{score}</div>
      <button
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-zinc-100 disabled:opacity-60 dark:hover:bg-zinc-900",
          vote === -1 ? "text-red-600" : "text-zinc-600 dark:text-zinc-300"
        )}
        onClick={() => apply(-1)}
        disabled={pending}
        aria-label="Downvote"
      >
        <ArrowBigDown className="h-5 w-5" />
      </button>
    </div>
  );
}

