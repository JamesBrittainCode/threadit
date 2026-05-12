import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  commentId: z.number().int().positive(),
  value: z.union([z.literal(-1), z.literal(1), z.literal(0)])
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const { supabase } = createSupabaseRouteClient(request);
  const db = supabase as any;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (body.value === 0) {
    const { error } = await db
      .from("comment_votes")
      .delete()
      .eq("comment_id", body.commentId)
      .eq("user_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  const { data: existing } = await db
    .from("comment_votes")
    .select("value")
    .eq("comment_id", body.commentId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing?.value === body.value) {
    const { error } = await db
      .from("comment_votes")
      .delete()
      .eq("comment_id", body.commentId)
      .eq("user_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, cleared: true });
  }

  const { error } = await db.from("comment_votes").upsert(
    {
      comment_id: body.commentId,
      user_id: user.id,
      value: body.value
    },
    { onConflict: "comment_id,user_id" }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
