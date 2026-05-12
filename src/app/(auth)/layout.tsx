import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4">
      <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2">
        <div className="hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-zinc-50 to-white p-8 shadow-soft dark:border-zinc-900 dark:from-zinc-950 dark:to-zinc-900 md:block">
          <Link href="/" className="inline-flex items-center gap-2 font-semibold tracking-tight">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950">
              T
            </span>
            Threadit
          </Link>
          <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-300">
            A community-based discussion platform built with Next.js + Supabase. Log in to create posts, vote, and join communities.
          </p>
          <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
            Tip: enable OAuth providers in Supabase Auth to allow one-click sign in.
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
          {children}
        </div>
      </div>
    </div>
  );
}

