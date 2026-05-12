export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-4xl px-3 py-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
        <div className="h-4 w-1/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-3 h-3 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-6 space-y-3">
          <div className="h-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}

