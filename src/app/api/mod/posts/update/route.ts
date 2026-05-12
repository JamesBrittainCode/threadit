import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  postId: z.number().int().positive(),
  action: z.union([z.literal("lock"), z.literal("unlock"), z.literal("remove"), z.literal("restore"), z.literal("pin"), z.literal("unpin")]),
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

  const patch: Record<string, unknown> = {};
  if (body.action === "lock") patch.is_locked = true;
  if (body.action === "unlock") patch.is_locked = false;
  if (body.action === "remove") {
    patch.is_removed = true;
    patch.removed_reason = body.reason ?? null;
  }
  if (body.action === "restore") {
    patch.is_removed = false;
    patch.removed_reason = null;
  }
  if (body.action === "pin") patch.pinned_at = new Date().toISOString();
  if (body.action === "unpin") patch.pinned_at = null;

  const { data: post } = await db.from("posts").select("community_id").eq("id", body.postId).maybeSingle();
  if (!post) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });

  const { error } = await db.from("posts").update(patch).eq("id", body.postId);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });

  await db.from("moderation_actions").insert({
    community_id: post.community_id,
    actor_id: user.id,
    action:
      body.action === "lock"
        ? "lock_post"
        : body.action === "pin"
          ? "pin_post"
          : body.action === "remove"
            ? "remove_post"
            : body.action === "restore"
              ? "remove_post"
              : body.action === "unlock"
                ? "lock_post"
                : "pin_post",
    post_id: body.postId,
    details: { action: body.action, reason: body.reason ?? null }
  });

  return NextResponse.json({ ok: true });
}
