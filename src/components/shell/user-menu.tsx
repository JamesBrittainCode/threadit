"use client";

import * as React from "react";
import Link from "next/link";
import { LogOut, Settings, User } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";

export function UserMenu() {
  const supabase = React.useMemo(() => createSupabaseBrowserClient(), []);
  const [userId, setUserId] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUserId(data.user?.id ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  if (!userId) {
    return (
      <div className="hidden items-center gap-2 sm:flex">
        <Button asChild variant="ghost">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild>
          <Link href="/signup">Sign up</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="relative">
      <Button variant="ghost" onClick={() => setOpen((v) => !v)} aria-label="User menu">
        <User className="h-5 w-5" />
      </Button>
      <div
        className={cn(
          "absolute right-0 top-10 w-44 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft dark:border-zinc-900 dark:bg-zinc-950",
          open ? "block" : "hidden"
        )}
        onMouseLeave={() => setOpen(false)}
      >
        <Link
          href="/settings"
          className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-900"
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
        <button
          className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-900"
          onClick={async () => {
            await supabase.auth.signOut();
            setOpen(false);
            window.location.href = "/";
          }}
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );
}

