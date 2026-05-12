"use client";

import * as React from "react";
import { MarkdownEditor } from "@/components/posts/markdown-editor";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function ReplyBox({ postId, parentId }: { postId: number; parentId: number | null }) {
  const [open, setOpen] = React.useState(parentId === null);
  const [body, setBody] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  return (
    <div>
      {parentId !== null ? (
        <button
          type="button"
          className="text-xs font-medium text-zinc-700 hover:underline dark:text-zinc-300"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Hide reply" : "Reply"}
        </button>
      ) : null}

      {open ? (
        <div className="mt-2 space-y-2">
          <MarkdownEditor value={body} onChange={setBody} placeholder="Write a reply…" />
          <div className="flex justify-end gap-2">
            {parentId !== null ? (
              <Button variant="secondary" type="button" onClick={() => setOpen(false)} disabled={pending}>
                Cancel
              </Button>
            ) : null}
            <Button
              type="button"
              disabled={pending || body.trim().length === 0}
              onClick={() => {
                const content = body.trim();
                if (!content) return;
                startTransition(async () => {
                  const res = await fetch("/api/comments/create", {
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ postId, parentId, body: content })
                  });
                  if (!res.ok) {
                    toast.error("Could not reply", { description: "Please log in and try again." });
                    return;
                  }
                  setBody("");
                  if (parentId !== null) setOpen(false);
                  window.location.reload();
                });
              }}
            >
              Reply
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

