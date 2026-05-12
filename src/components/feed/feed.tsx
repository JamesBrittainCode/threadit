"use client";

import * as React from "react";
import { PostCard } from "@/components/posts/post-card";
import type { FeedPost } from "@/lib/queries/posts";

type Scope = "home" | "popular" | "community";

export function Feed({
  scope,
  sort,
  community
}: {
  scope: Scope;
  sort: string;
  community?: string;
}) {
  const [items, setItems] = React.useState<FeedPost[]>([]);
  const [cursor, setCursor] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);

  const loadMore = React.useCallback(async () => {
    if (loading || done) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("scope", scope);
      params.set("sort", sort === "home" ? "hot" : sort);
      params.set("limit", "15");
      if (community) params.set("community", community);
      if (cursor) params.set("cursor", cursor);
      const res = await fetch(`/api/feed?${params.toString()}`, { cache: "no-store" });
      const json = (await res.json()) as { posts: FeedPost[]; nextCursor: string | null };
      setItems((prev) => [...prev, ...json.posts]);
      setCursor(json.nextCursor);
      if (!json.nextCursor || json.posts.length === 0) setDone(true);
    } finally {
      setLoading(false);
    }
  }, [community, cursor, done, loading, scope, sort]);

  React.useEffect(() => {
    setItems([]);
    setCursor(null);
    setDone(false);
  }, [scope, sort, community]);

  React.useEffect(() => {
    void loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, sort, community]);

  React.useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) void loadMore();
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  if (items.length === 0 && done) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-600 shadow-soft dark:border-zinc-900 dark:bg-zinc-950 dark:text-zinc-400">
        Nothing here yet. Be the first to post.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
      <div ref={sentinelRef} className="h-10" />
      {loading ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600 shadow-soft dark:border-zinc-900 dark:bg-zinc-950 dark:text-zinc-400">
          Loading…
        </div>
      ) : null}
    </div>
  );
}

