"use client";

import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function ModActionMenu({
  postId,
  initialLocked,
  initialRemoved,
  initialPinned
}: {
  postId: number;
  initialLocked: boolean;
  initialRemoved: boolean;
  initialPinned: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [locked, setLocked] = React.useState(initialLocked);
  const [removed, setRemoved] = React.useState(initialRemoved);
  const [pinned, setPinned] = React.useState(initialPinned);
  const [pending, startTransition] = React.useTransition();

  const run = (action: "lock" | "unlock" | "remove" | "restore" | "pin" | "unpin") => {
    startTransition(async () => {
      const res = await fetch("/api/mod/posts/update", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ postId, action })
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        toast.error("Mod action failed", { description: json.error ?? "Please try again." });
        return;
      }
      if (action === "lock") setLocked(true);
      if (action === "unlock") setLocked(false);
      if (action === "remove") setRemoved(true);
      if (action === "restore") setRemoved(false);
      if (action === "pin") setPinned(true);
      if (action === "unpin") setPinned(false);
      toast.success("Updated");
    });
  };

  return (
    <div className="relative">
      <Button variant="ghost" onClick={() => setOpen((v) => !v)} disabled={pending} aria-label="Mod actions">
        <MoreHorizontal className="h-5 w-5" />
      </Button>
      {open ? (
        <div
          className="absolute right-0 top-10 w-44 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft dark:border-zinc-900 dark:bg-zinc-950"
          onMouseLeave={() => setOpen(false)}
        >
          <MenuItem onClick={() => run(locked ? "unlock" : "lock")} label={locked ? "Unlock" : "Lock"} />
          <MenuItem onClick={() => run(pinned ? "unpin" : "pin")} label={pinned ? "Unpin" : "Pin"} />
          <MenuItem onClick={() => run(removed ? "restore" : "remove")} label={removed ? "Restore" : "Remove"} />
        </div>
      ) : null}
    </div>
  );
}

function MenuItem({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-900"
      onClick={() => {
        onClick();
      }}
    >
      {label}
    </button>
  );
}

