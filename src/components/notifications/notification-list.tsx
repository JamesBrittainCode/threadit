"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/components/ui/cn";
import { toast } from "sonner";
import { formatDistanceToNowStrict } from "date-fns";

type Item = {
  id: number;
  type: string;
  title: string | null;
  body: string | null;
  created_at: string;
  is_read: boolean;
  post_id: number | null;
  comment_id: number | null;
  community_id: string | null;
  actor: { username: string } | null;
  post?: { communities?: { slug: string } | null } | null;
};

export function NotificationList({ items }: { items: Item[] }) {
  const [state, setState] = React.useState(items);

  if (state.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-600 shadow-soft dark:border-zinc-900 dark:bg-zinc-950 dark:text-zinc-400">
        No notifications yet.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {state.map((n) => {
        const slug = n.post?.communities?.slug;
        const href = n.post_id && slug ? `/t/${slug}/comments/${n.post_id}` : "/";
        return (
          <div
            key={n.id}
            className={cn(
              "rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950",
              !n.is_read ? "ring-1 ring-zinc-200 dark:ring-zinc-800" : ""
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  {n.actor?.username ? (
                    <Link href={`/u/${n.actor.username}`} className="font-semibold hover:underline">
                      u/{n.actor.username}
                    </Link>
                  ) : (
                    <span className="font-semibold">System</span>
                  )}{" "}
                  <span>•</span> {formatDistanceToNowStrict(new Date(n.created_at), { addSuffix: true })}
                </div>
                <div className="mt-1 text-sm font-semibold">{n.title ?? "Notification"}</div>
                {n.body ? <div className="mt-1 text-sm text-zinc-700 dark:text-zinc-200">{n.body}</div> : null}
                {n.post_id ? (
                  <Link href={href} className="mt-2 inline-block text-xs text-zinc-600 hover:underline dark:text-zinc-400">
                    View thread
                  </Link>
                ) : null}
              </div>
              {!n.is_read ? (
                <button
                  className="text-xs font-medium text-zinc-700 hover:underline dark:text-zinc-300"
                  onClick={async () => {
                    const prev = state;
                    setState((s) => s.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
                    const res = await fetch("/api/notifications/mark-read", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({ id: n.id })
                    });
                    if (!res.ok) {
                      setState(prev);
                      toast.error("Could not mark as read");
                    }
                  }}
                >
                  Mark read
                </button>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
