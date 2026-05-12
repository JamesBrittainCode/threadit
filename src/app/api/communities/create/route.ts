import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  slug: z.string().min(3).max(21).regex(/^[a-z0-9_]+$/i),
  name: z.string().min(3).max(60),
  description: z.string().max(400).optional()
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const { supabase } = createSupabaseRouteClient(request);
  const db = supabase as any;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const { data: inserted, error } = await db
    .from("communities")
    .insert({
      slug: body.slug,
      name: body.name,
      description: body.description ?? null,
      created_by: user.id
    })
    .select("id,slug")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });

  // Make creator a member + owner role (best-effort)
  await Promise.all([
    db.from("community_members").insert({ community_id: inserted.id, user_id: user.id }),
    db.from("community_roles").insert({ community_id: inserted.id, user_id: user.id, role: "owner" })
  ]);

  return NextResponse.json({ ok: true, slug: inserted.slug });
}
