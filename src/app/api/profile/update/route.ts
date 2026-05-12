import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  display_name: z.string().max(60).nullable().optional(),
  bio: z.string().max(400).nullable().optional(),
  is_profile_public: z.boolean().optional(),
  is_saved_public: z.boolean().optional()
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const { supabase } = createSupabaseRouteClient(request);
  const db = supabase as any;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const { error } = await db.from("profiles").update(body).eq("id", user.id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
