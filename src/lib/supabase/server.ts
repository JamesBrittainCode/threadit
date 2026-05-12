import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getEnv } from "@/lib/env";
import type { Database } from "@/lib/supabase/database.types";

export function createSupabaseServerClient() {
  const cookieStore = cookies();
  const env = getEnv();

  return createServerClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: { [key: string]: unknown }) {
        cookieStore.set({ name, value, ...options });
      },
      remove(name: string, options: { [key: string]: unknown }) {
        cookieStore.set({ name, value: "", ...options });
      }
    }
  });
}
