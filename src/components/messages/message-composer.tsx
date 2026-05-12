"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function MessageComposer() {
  const [toUsername, setToUsername] = React.useState("");
  const [body, setBody] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  return (
    <form
      className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950"
      onSubmit={(e) => {
        e.preventDefault();
        const to = toUsername.trim().replace(/^u\//, "");
        const message = body.trim();
        if (!to || !message) return;
        startTransition(async () => {
          const res = await fetch("/api/messages/send", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ toUsername: to, body: message })
          });
          const json = (await res.json()) as { ok?: boolean; error?: string };
          if (!res.ok || !json.ok) {
            toast.error("Could not send message", { description: json.error ?? "Please try again." });
            return;
          }
          setBody("");
          toast.success("Sent");
          window.location.reload();
        });
      }}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="md:col-span-1">
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">To</label>
          <Input value={toUsername} onChange={(e) => setToUsername(e.target.value)} className="mt-1" placeholder="username" />
        </div>
        <div className="md:col-span-2">
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Message</label>
          <Input value={body} onChange={(e) => setBody(e.target.value)} className="mt-1" placeholder="Say hi…" />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending || !toUsername.trim() || !body.trim()}>
          Send
        </Button>
      </div>
    </form>
  );
}

