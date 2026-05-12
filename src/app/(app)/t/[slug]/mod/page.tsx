import { redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerUser } from "@/lib/supabase/auth";
import { RuleEditor } from "@/components/mod/rule-editor";

export default async function ModDashboard({ params }: { params: { slug: string } }) {
  const user = await getServerUser();
  if (!user) redirect("/login");

  const supabase = createSupabaseServerClient();
  const { data: community } = await supabase.from("communities").select("id,slug,name").eq("slug", params.slug).maybeSingle();
  const c = community as unknown as null | { id: string; slug: string; name: string };
  if (!c) redirect(`/t/${params.slug}`);

  const { data: isMod } = await supabase
    .from("community_roles")
    .select("role")
    .eq("community_id", c.id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!isMod) redirect(`/t/${params.slug}`);

  const { data: rules } = await supabase
    .from("community_rules")
    .select("id,title,description,position")
    .eq("community_id", c.id)
    .order("position", { ascending: true });
  const ruleList =
    (rules ?? []) as unknown as { id: string; title: string; description: string | null; position: number }[];

  return (
    <div className="mx-auto w-full max-w-4xl px-3 py-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Mod tools</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            t/{c.slug} • Manage rules (v1)
          </p>
        </div>
        <Link href={`/t/${c.slug}`} className="text-sm text-zinc-600 hover:underline dark:text-zinc-400">
          Back
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
            <p className="text-sm font-semibold">Rules</p>
            <div className="mt-3 space-y-2">
            {ruleList.map((r) => (
                <div key={r.id} className="rounded-lg border border-zinc-200 p-3 text-sm dark:border-zinc-800">
                  <div className="font-medium">{r.title}</div>
                  {r.description ? <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{r.description}</div> : null}
                </div>
              ))}
            {ruleList.length === 0 ? <div className="text-sm text-zinc-600 dark:text-zinc-400">No rules yet.</div> : null}
            </div>
          </div>
        <RuleEditor communityId={c.id} />
      </div>
    </div>
  );
}
