import { createSupabaseServerClient } from "@/lib/supabase/server";

export type FeedPost = {
  id: number;
  community_id: string;
  author_id: string;
  type: "text" | "link" | "image" | "poll";
  title: string;
  body: string | null;
  url: string | null;
  image_path: string | null;
  is_nsfw: boolean;
  is_spoiler: boolean;
  is_locked: boolean;
  is_removed: boolean;
  created_at: string;
  score: number;
  upvotes: number;
  downvotes: number;
  comment_count: number;
  hot_rank: number;
  communities: { slug: string; name: string } | null;
  profiles: { username: string; display_name: string | null } | null;
  viewer_vote: -1 | 0 | 1;
  viewer_saved: boolean;
};

const selectPost = `
  id,community_id,author_id,type,title,body,url,image_path,is_nsfw,is_spoiler,is_locked,is_removed,created_at,score,upvotes,downvotes,comment_count,hot_rank,
  communities:community_id(slug,name),
  profiles:author_id(username,display_name)
` as const;

export async function getFeedPosts({
  sort,
  limit,
  cursor,
  viewerId,
  scope,
  communitySlug
}: {
  sort: string;
  limit: number;
  cursor?: string | null;
  viewerId?: string | null;
  scope: "home" | "popular" | "community";
  communitySlug?: string;
}) {
  const supabase = createSupabaseServerClient();

  let query = supabase.from("posts").select(selectPost).limit(limit);

  if (scope === "community") {
    if (!communitySlug) return { posts: [] as FeedPost[], nextCursor: null as string | null };
    const { data: community } = await supabase
      .from("communities")
      .select("id")
      .eq("slug", communitySlug)
      .maybeSingle();
    const c = community as unknown as null | { id: string };
    if (!c) return { posts: [] as FeedPost[], nextCursor: null as string | null };
    query = query.eq("community_id", c.id);
  }

  if (scope === "home" && viewerId) {
    const { data: memberships } = await supabase
      .from("community_members")
      .select("community_id")
      .eq("user_id", viewerId);
    const rows = (memberships ?? []) as unknown as { community_id: string }[];
    const ids = rows.map((m) => m.community_id);
    if (ids.length > 0) query = query.in("community_id", ids);
  }

  // Keyset pagination
  if (cursor) {
    if (sort === "new") {
      query = query.lt("created_at", cursor);
    } else if (sort === "top") {
      const score = Number(cursor);
      if (!Number.isNaN(score)) query = query.lt("score", score);
    } else {
      const hot = Number(cursor);
      if (!Number.isNaN(hot)) query = query.lt("hot_rank", hot);
    }
  }

  if (sort === "new") query = query.order("created_at", { ascending: false });
  else if (sort === "top") query = query.order("score", { ascending: false });
  else query = query.order("hot_rank", { ascending: false });

  const { data, error } = await query;
  if (error) throw error;

  const base = (data ?? []) as Omit<FeedPost, "viewer_vote" | "viewer_saved">[];
  const ids = base.map((p) => p.id);

  let votesByPostId = new Map<number, -1 | 1>();
  let savedByPostId = new Set<number>();

  if (viewerId && ids.length > 0) {
    const [{ data: votes }, { data: saved }] = await Promise.all([
      supabase.from("post_votes").select("post_id,value").eq("user_id", viewerId).in("post_id", ids),
      supabase.from("saved_items").select("post_id").eq("user_id", viewerId).in("post_id", ids)
    ]);

    const voteRows = (votes ?? []) as unknown as { post_id: number; value: -1 | 1 }[];
    voteRows.forEach((v) => votesByPostId.set(v.post_id, v.value));

    const savedRows = (saved ?? []) as unknown as { post_id: number | null }[];
    savedRows.forEach((s) => {
      if (typeof s.post_id === "number") savedByPostId.add(s.post_id);
    });
  }

  const posts: FeedPost[] = base.map((p) => ({
    ...(p as FeedPost),
    viewer_vote: votesByPostId.get(p.id) ?? 0,
    viewer_saved: savedByPostId.has(p.id)
  }));

  const last = posts.at(-1);
  const nextCursor =
    last == null
      ? null
      : sort === "new"
        ? last.created_at
        : sort === "top"
          ? String(last.score)
          : String(last.hot_rank);

  return { posts, nextCursor };
}
