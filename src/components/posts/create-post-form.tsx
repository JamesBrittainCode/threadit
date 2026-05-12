"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MarkdownEditor } from "@/components/posts/markdown-editor";
import { toast } from "sonner";

const schema = z.object({
  communitySlug: z.string().min(3).max(21),
  type: z.union([z.literal("text"), z.literal("link")]),
  title: z.string().min(3).max(300),
  body: z.string().max(20000).optional(),
  url: z.string().url().optional()
});

export function CreatePostForm({ communities }: { communities: { slug: string; name: string }[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const preselected = params.get("c") ?? "";

  const [communitySlug, setCommunitySlug] = React.useState(preselected || communities[0]?.slug || "");
  const [type, setType] = React.useState<"text" | "link">("text");
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = schema.safeParse({
          communitySlug,
          type,
          title,
          body: type === "text" ? body : undefined,
          url: type === "link" ? url : undefined
        });
        if (!parsed.success) {
          toast.error("Fix the form", { description: parsed.error.errors[0]?.message });
          return;
        }
        startTransition(async () => {
          const res = await fetch("/api/posts/create", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(parsed.data)
          });
          const json = (await res.json()) as { ok?: boolean; error?: string; slug?: string; postId?: number };
          if (!res.ok || !json.ok) {
            toast.error("Could not create post", { description: json.error ?? "Please try again." });
            return;
          }
          router.push(`/t/${json.slug}/comments/${json.postId}`);
          router.refresh();
        });
      }}
    >
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Community</label>
            <select
              value={communitySlug}
              onChange={(e) => setCommunitySlug(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-800 dark:bg-zinc-950 dark:focus:border-zinc-600 dark:focus:ring-zinc-900"
            >
              {communities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  t/{c.slug} — {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Type</label>
            <div className="mt-1 flex rounded-md border border-zinc-200 bg-zinc-50 p-1 text-sm shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
              {(["text", "link"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={
                    type === t
                      ? "flex-1 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-zinc-50 dark:text-zinc-950"
                      : "flex-1 rounded-md px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-white dark:text-zinc-200 dark:hover:bg-zinc-950"
                  }
                >
                  {t === "text" ? "Text" : "Link"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Title</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1" placeholder="What do you want to discuss?" />
          <p className="mt-1 text-xs text-zinc-500">3–300 characters.</p>
        </div>
      </div>

      {type === "text" ? (
        <MarkdownEditor value={body} onChange={setBody} placeholder="Write your post…" />
      ) : (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950">
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">URL</label>
          <Input value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1" placeholder="https://example.com" />
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <Button type="submit" disabled={pending}>
          Post
        </Button>
      </div>
    </form>
  );
}

