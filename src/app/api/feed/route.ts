import { NextResponse, type NextRequest } from "next/server";
import { getFeedPosts } from "@/lib/queries/posts";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { supabase } = createSupabaseRouteClient(request);
  const url = new URL(request.url);

  const scope = (url.searchParams.get("scope") ?? "home") as "home" | "popular" | "community";
  const sort = url.searchParams.get("sort") ?? "hot";
  const cursor = url.searchParams.get("cursor");
  const community = url.searchParams.get("community") ?? undefined;
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 20) || 20, 50);

  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { posts, nextCursor } = await getFeedPosts({
    sort,
    limit,
    cursor,
    viewerId: user?.id ?? null,
    scope: scope === "popular" ? "popular" : scope,
    communitySlug: community
  });

  return NextResponse.json({ posts, nextCursor });
}
