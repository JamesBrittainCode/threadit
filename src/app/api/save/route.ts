import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  postId: z.number().int().positive().optional(),
  commentId: z.number().int().positive().optional()
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const { supabase } = createSupabaseRouteClient(request);
  const db = supabase as any;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!body.postId && !body.commentId) return NextResponse.json({ error: "Missing target" }, { status: 400 });

  const row = { user_id: user.id, post_id: body.postId ?? null, comment_id: body.commentId ?? null };

  const { data: existing } = await db
    .from("saved_items")
    .select("user_id")
    .match(row)
    .maybeSingle();

  if (existing) {
    const { error } = await db.from("saved_items").delete().match(row);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, saved: false });
  }

  const { error } = await db.from("saved_items").insert(row);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, saved: true });
}
