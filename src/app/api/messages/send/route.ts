import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

const schema = z.object({
  toUsername: z.string().min(3).max(40),
  body: z.string().min(1).max(2000)
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const { supabase } = createSupabaseRouteClient(request);
  const db = supabase as any;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const { data: recipient } = await db
    .from("profiles")
    .select("id,username")
    .eq("username", body.toUsername)
    .maybeSingle();
  if (!recipient) return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });

  const { error } = await db.from("messages").insert({
    sender_id: user.id,
    recipient_id: recipient.id,
    body: body.body
  });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
