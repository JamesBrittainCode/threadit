import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  communityId: z.string().uuid(),
  title: z.string().min(1).max(80),
  description: z.string().max(300).nullable().optional()
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const { supabase } = createSupabaseRouteClient(request);
  const db = supabase as any;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  // RLS enforces mod role
  const { data: existing } = await db
    .from("community_rules")
    .select("position")
    .eq("community_id", body.communityId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const position = (existing?.position ?? 0) + 1;

  const { error } = await db.from("community_rules").insert({
    community_id: body.communityId,
    title: body.title,
    description: body.description ?? null,
    position
  });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
