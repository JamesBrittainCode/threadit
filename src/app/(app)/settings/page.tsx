import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/supabase/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/user/settings-form";

export default async function SettingsPage() {
  const user = await getServerUser();
  if (!user) redirect("/login");

  const supabase = createSupabaseServerClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id,username,display_name,bio,is_profile_public,is_saved_public,karma,cake_day")
    .eq("id", user.id)
    .single();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-6">
      <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Profile and privacy.</p>
      <div className="mt-6">
        <SettingsForm profile={profile} />
      </div>
    </div>
  );
}
