import { redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerUser } from "@/lib/supabase/auth";
import { NotificationList } from "@/components/notifications/notification-list";

export default async function NotificationsPage() {
  const user = await getServerUser();
  if (!user) redirect("/login");

  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("notifications")
    .select(
      "id,type,title,body,created_at,is_read,post_id,comment_id,community_id,actor:actor_id(username),post:post_id(community_id,communities:community_id(slug))"
    )
    .eq("recipient_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Notifications</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Replies, mentions, and updates.</p>
        </div>
        <Link href="/" className="text-sm text-zinc-600 hover:underline dark:text-zinc-400">
          Back
        </Link>
      </div>
      <div className="mt-6">
        <NotificationList items={data ?? []} />
      </div>
    </div>
  );
}
