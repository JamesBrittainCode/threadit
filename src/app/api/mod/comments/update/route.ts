import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  commentId: z.number().int().positive(),
  action: z.union([z.literal("remove"), z.literal("restore")]),
  reason: z.string().max(200).optional()
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const { supabase } = createSupabaseRouteClient(request);
  const db = supabase as any;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const { data: comment } = await db.from("comments").select("post_id").eq("id", body.commentId).maybeSingle();
  if (!comment) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });

  const patch: Record<string, unknown> =
    body.action === "remove" ? { is_removed: true, removed_reason: body.reason ?? null } : { is_removed: false, removed_reason: null };

  const { error } = await db.from("comments").update(patch).eq("id", body.commentId);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });

  await db.from("moderation_actions").insert({
    actor_id: user.id,
    action: "remove_comment",
    comment_id: body.commentId,
    details: { action: body.action, reason: body.reason ?? null }
  });

  return NextResponse.json({ ok: true });
}
