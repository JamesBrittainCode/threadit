"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/components/ui/cn";

const options = [
  { value: "home", label: "Home" },
  { value: "hot", label: "Hot" },
  { value: "new", label: "New" },
  { value: "top", label: "Top" }
];

export function FeedSorter({ value }: { value: string }) {
  const router = useRouter();
  const params = useSearchParams();

  return (
    <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-1 text-sm shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
      {options.map((o) => (
        <button
          key={o.value}
          className={cn(
            "rounded-md px-2.5 py-1.5 text-xs font-medium",
            value === o.value
              ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950"
              : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
          )}
          onClick={() => {
            const next = new URLSearchParams(params.toString());
            next.set("sort", o.value);
            router.push(`/?${next.toString()}`);
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

