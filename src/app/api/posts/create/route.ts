import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  communitySlug: z.string().min(3).max(21),
  type: z.union([z.literal("text"), z.literal("link")]),
  title: z.string().min(3).max(300),
  body: z.string().max(20000).optional(),
  url: z.string().url().optional()
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const { supabase } = createSupabaseRouteClient(request);
  const db = supabase as any;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const { data: community } = await db.from("communities").select("id,slug").eq("slug", body.communitySlug).maybeSingle();
  if (!community) return NextResponse.json({ ok: false, error: "Community not found" }, { status: 404 });

  const { data: inserted, error } = await db
    .from("posts")
    .insert({
      community_id: community.id,
      author_id: user.id,
      type: body.type,
      title: body.title,
      body: body.type === "text" ? body.body ?? null : null,
      url: body.type === "link" ? body.url ?? null : null
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, slug: community.slug, postId: inserted.id });
}
