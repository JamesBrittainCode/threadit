"use client";

import * as React from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function NotificationBell() {
  const supabase = React.useMemo(() => createSupabaseBrowserClient(), []);
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let active = true;

    (async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();
      if (!active || !user) return;

      const { count } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("recipient_id", user.id)
        .eq("is_read", false);

      setCount(count ?? 0);

      channel = supabase
        .channel(`notifications:${user.id}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "notifications", filter: `recipient_id=eq.${user.id}` },
          () => {
            supabase
              .from("notifications")
              .select("id", { count: "exact", head: true })
              .eq("recipient_id", user.id)
              .eq("is_read", false)
              .then(({ count }) => setCount(count ?? 0));
          }
        )
        .subscribe();
    })();

    return () => {
      active = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, [supabase]);

  return (
    <Button asChild variant="ghost" className="relative" aria-label="Notifications">
      <Link href="/notifications">
        <Bell className="h-5 w-5" />
        {count > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-semibold text-white">
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </Link>
    </Button>
  );
}

