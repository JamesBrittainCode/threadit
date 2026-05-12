"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function RuleEditor({ communityId }: { communityId: string }) {
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  return (
    <form
      className="rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950"
      onSubmit={(e) => {
        e.preventDefault();
        const t = title.trim();
        if (!t) return;
        startTransition(async () => {
          const res = await fetch("/api/mod/rules/create", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ communityId, title: t, description: description.trim() || null })
          });
          const json = (await res.json()) as { ok?: boolean; error?: string };
          if (!res.ok || !json.ok) {
            toast.error("Could not add rule", { description: json.error ?? "Please try again." });
            return;
          }
          setTitle("");
          setDescription("");
          toast.success("Rule added");
          window.location.reload();
        });
      }}
    >
      <p className="text-sm font-semibold">Add rule</p>
      <div className="mt-3 space-y-3">
        <div>
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Title</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1" />
        </div>
        <div>
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Description</label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1" />
        </div>
        <Button type="submit" disabled={pending || !title.trim()}>
          Add rule
        </Button>
      </div>
    </form>
  );
}

