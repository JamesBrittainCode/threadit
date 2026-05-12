import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const getServerUser = cache(async () => {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user ?? null;
});

