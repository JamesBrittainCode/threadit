import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  postId: z.number().int().positive(),
  parentId: z.number().int().positive().nullable().optional(),
  body: z.string().min(1).max(20000)
});

function makePath(parentPath: string | null, id: number) {
  const part = id.toString(36).padStart(8, "0");
  return parentPath ? `${parentPath}.${part}` : part;
}

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const { supabase } = createSupabaseRouteClient(request);
  const db = supabase as any;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  let parentPath: string | null = null;
  let depth = 0;
  if (body.parentId) {
    const { data: parent } = await db.from("comments").select("id,path,depth").eq("id", body.parentId).maybeSingle();
    const p = parent as unknown as null | { path: string; depth: number };
    if (!p) return NextResponse.json({ ok: false, error: "Parent not found" }, { status: 404 });
    parentPath = p.path;
    depth = (p.depth ?? 0) + 1;
  }

  // Insert first to get ID, then update path for stable ordering
  const { data: inserted, error } = await db
    .from("comments")
    .insert({
      post_id: body.postId,
      author_id: user.id,
      parent_id: body.parentId ?? null,
      body: body.body,
      depth,
      path: "pending"
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });

  const insertedRow = inserted as unknown as { id: number };
  const path = makePath(parentPath, insertedRow.id);
  const { error: updateError } = await db.from("comments").update({ path }).eq("id", insertedRow.id);
  if (updateError) return NextResponse.json({ ok: false, error: updateError.message }, { status: 400 });

  return NextResponse.json({ ok: true, commentId: insertedRow.id });
}
