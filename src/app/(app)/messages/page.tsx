import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerUser } from "@/lib/supabase/auth";
import { MessageComposer } from "@/components/messages/message-composer";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";

export default async function MessagesPage() {
  const user = await getServerUser();
  if (!user) redirect("/login");

  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("messages")
    .select("id,body,created_at,sender:sender_id(username),recipient:recipient_id(username)")
    .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
    .order("created_at", { ascending: false })
    .limit(50);
  const list =
    (data ?? []) as unknown as {
      id: number;
      body: string;
      created_at: string;
      sender: { username: string } | null;
      recipient: { username: string } | null;
    }[];

  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-6">
      <h1 className="text-xl font-semibold tracking-tight">Messages</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Basic private messages.</p>

      <div className="mt-6">
        <MessageComposer />
      </div>

      <div className="mt-6 space-y-2">
        {list.map((m) => (
          <div key={m.id} className="rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
            <div className="text-xs text-zinc-600 dark:text-zinc-400">
              <Link href={`/u/${m.sender?.username ?? "unknown"}`} className="font-semibold hover:underline">
                u/{m.sender?.username ?? "unknown"}
              </Link>{" "}
              →{" "}
              <Link href={`/u/${m.recipient?.username ?? "unknown"}`} className="font-semibold hover:underline">
                u/{m.recipient?.username ?? "unknown"}
              </Link>{" "}
              <span>•</span> {formatDistanceToNowStrict(new Date(m.created_at), { addSuffix: true })}
            </div>
            <div className="mt-2 text-sm text-zinc-800 dark:text-zinc-200">{m.body}</div>
          </div>
        ))}
        {list.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-600 shadow-soft dark:border-zinc-900 dark:bg-zinc-950 dark:text-zinc-400">
            No messages yet.
          </div>
        ) : null}
      </div>
    </div>
  );
}
