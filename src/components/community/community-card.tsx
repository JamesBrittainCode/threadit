import Link from "next/link";
import { cn } from "@/components/ui/cn";

export function CommunityCard({
  community,
  compact
}: {
  community: { id: string; slug: string; name: string; member_count: number };
  compact?: boolean;
}) {
  return (
    <Link
      href={`/t/${community.slug}`}
      className={cn(
        "flex items-center justify-between rounded-md border border-transparent px-2.5 py-2 text-sm hover:border-zinc-200 hover:bg-zinc-50 dark:hover:border-zinc-800 dark:hover:bg-zinc-900/30",
        compact ? "py-1.5" : ""
      )}
    >
      <div className="min-w-0">
        <div className="truncate font-medium">t/{community.slug}</div>
        {!compact ? (
          <div className="truncate text-xs text-zinc-600 dark:text-zinc-400">{community.name}</div>
        ) : null}
      </div>
      <div className="text-xs text-zinc-600 dark:text-zinc-400">{community.member_count.toLocaleString()}</div>
    </Link>
  );
}

