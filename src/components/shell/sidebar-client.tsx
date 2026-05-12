"use client";

import * as React from "react";
import Link from "next/link";
import { NavLinks } from "@/components/shell/sidebar-links";
import { ButtonLink } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SidebarClient({ onNavigate }: { onNavigate?: () => void }) {
  const supabase = React.useMemo(() => createSupabaseBrowserClient(), []);
  const [authed, setAuthed] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setAuthed(Boolean(data.user));
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setAuthed(Boolean(session?.user)));
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  return (
    <div className="space-y-3">
      <nav className="rounded-xl border border-zinc-200 bg-white p-3 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
        <div onClick={onNavigate}>
          <NavLinks />
        </div>
        <div className="mt-3">
          <ButtonLink href="/t/create" className="w-full" onClick={onNavigate}>
            Create community
          </ButtonLink>
        </div>
      </nav>

      {authed ? null : (
        <div className="rounded-xl border border-zinc-200 bg-white p-3 text-sm shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
          <p className="font-medium">Join the conversation</p>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">Log in to vote, comment, and post.</p>
          <div className="mt-3 flex gap-2">
            <ButtonLink href="/login" variant="secondary" className="flex-1" onClick={onNavigate}>
              Log in
            </ButtonLink>
            <ButtonLink href="/signup" className="flex-1" onClick={onNavigate}>
              Sign up
            </ButtonLink>
          </div>
        </div>
      )}

      <Link href="/" className="block text-center text-xs text-zinc-500 hover:underline" onClick={onNavigate}>
        Close
      </Link>
    </div>
  );
}

