"use client";

import * as React from "react";
import { Bookmark } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { toast } from "sonner";

export function SaveButton({ postId, initialSaved }: { postId: number; initialSaved: boolean }) {
  const [saved, setSaved] = React.useState(initialSaved);
  const [pending, startTransition] = React.useTransition();

  return (
    <button
      className={cn(
        "inline-flex items-center gap-2 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium shadow-soft hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-800 dark:hover:bg-zinc-900",
        saved ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950" : "text-zinc-800 dark:text-zinc-100"
      )}
      disabled={pending}
      onClick={() => {
        const prev = saved;
        setSaved(!prev);
        startTransition(async () => {
          const res = await fetch("/api/save", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ postId })
          });
          if (!res.ok) {
            setSaved(prev);
            toast.error("Could not save", { description: "Please try again." });
          }
        });
      }}
      aria-label={saved ? "Unsave" : "Save"}
    >
      <Bookmark className="h-4 w-4" />
      {saved ? "Saved" : "Save"}
    </button>
  );
}

