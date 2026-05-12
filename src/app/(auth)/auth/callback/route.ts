import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  const { supabase } = createSupabaseRouteClient(request);
  if (code) await supabase.auth.exchangeCodeForSession(code);

  return NextResponse.redirect(new URL("/", request.url));
}
