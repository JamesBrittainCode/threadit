import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  communityId: z.string().uuid()
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const { supabase } = createSupabaseRouteClient(request);
  const db = supabase as any;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: existing } = await db
    .from("community_members")
    .select("community_id")
    .eq("community_id", body.communityId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    const { error } = await db
      .from("community_members")
      .delete()
      .eq("community_id", body.communityId)
      .eq("user_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, joined: false });
  }

  const { error } = await db.from("community_members").insert({ community_id: body.communityId, user_id: user.id });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, joined: true });
}
