import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CommentRow = {
  id: number;
  post_id: number;
  author_id: string;
  parent_id: number | null;
  body: string;
  depth: number;
  path: string;
  score: number;
  created_at: string;
  profiles: { username: string; display_name: string | null } | null;
  viewer_vote: -1 | 0 | 1;
};

export type CommentNode = CommentRow & { children: CommentNode[] };

export function buildCommentTree(rows: CommentRow[]) {
  const byId = new Map<number, CommentNode>();
  const roots: CommentNode[] = [];

  for (const r of rows) byId.set(r.id, { ...r, children: [] });
  for (const node of byId.values()) {
    if (node.parent_id && byId.has(node.parent_id)) byId.get(node.parent_id)!.children.push(node);
    else roots.push(node);
  }
  const sort = (a: CommentNode, b: CommentNode) => a.path.localeCompare(b.path);
  const sortTree = (nodes: CommentNode[]) => {
    nodes.sort(sort);
    nodes.forEach((n) => sortTree(n.children));
  };
  sortTree(roots);
  return roots;
}

export async function getPostComments({ postId, viewerId }: { postId: number; viewerId?: string | null }) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("comments")
    .select("id,post_id,author_id,parent_id,body,depth,path,score,created_at,profiles:author_id(username,display_name)")
    .eq("post_id", postId)
    .order("path", { ascending: true })
    .limit(2000);
  if (error) throw error;

  const base = (data ?? []) as Omit<CommentRow, "viewer_vote">[];
  const ids = base.map((c) => c.id);
  let votesById = new Map<number, -1 | 1>();

  if (viewerId && ids.length > 0) {
    const { data: votes } = await supabase
      .from("comment_votes")
      .select("comment_id,value")
      .eq("user_id", viewerId)
      .in("comment_id", ids);
    const voteRows = (votes ?? []) as unknown as { comment_id: number; value: -1 | 1 }[];
    voteRows.forEach((v) => votesById.set(v.comment_id, v.value));
  }

  const rows: CommentRow[] = base.map((c) => ({ ...(c as CommentRow), viewer_vote: votesById.get(c.id) ?? 0 }));
  return buildCommentTree(rows);
}
