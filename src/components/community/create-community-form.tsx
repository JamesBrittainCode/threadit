"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const schema = z.object({
  slug: z
    .string()
    .min(3)
    .max(21)
    .regex(/^[a-z0-9_]+$/i, "Use letters, numbers, and underscores"),
  name: z.string().min(3).max(60),
  description: z.string().max(400).optional()
});

export function CreateCommunityForm() {
  const router = useRouter();
  const [slug, setSlug] = React.useState("");
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  return (
    <form
      className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = schema.safeParse({ slug, name, description: description || undefined });
        if (!parsed.success) {
          toast.error("Fix the form", { description: parsed.error.errors[0]?.message });
          return;
        }
        startTransition(async () => {
          const res = await fetch("/api/communities/create", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(parsed.data)
          });
          const json = (await res.json()) as { ok?: boolean; error?: string; slug?: string };
          if (!res.ok || !json.ok) {
            toast.error("Could not create community", { description: json.error ?? "Please try again." });
            return;
          }
          router.push(`/t/${json.slug}`);
          router.refresh();
        });
      }}
    >
      <div>
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Slug</label>
        <div className="mt-1 flex items-center gap-2">
          <div className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-2 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
            t/
          </div>
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="example" />
        </div>
        <p className="mt-1 text-xs text-zinc-500">This becomes your community URL.</p>
      </div>
      <div>
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Name</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Example Community" className="mt-1" />
      </div>
      <div>
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Description</label>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1" />
      </div>
      <Button type="submit" disabled={pending}>
        Create community
      </Button>
    </form>
  );
}

