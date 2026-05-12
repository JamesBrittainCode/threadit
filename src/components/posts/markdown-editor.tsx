"use client";

import * as React from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/components/ui/cn";
import { MarkdownPreview } from "@/components/posts/markdown-preview";

export function MarkdownEditor({
  value,
  onChange,
  placeholder,
  className
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [tab, setTab] = React.useState<"write" | "preview">("write");

  return (
    <div className={cn("rounded-xl border border-zinc-200 bg-white shadow-soft dark:border-zinc-900 dark:bg-zinc-950", className)}>
      <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2 dark:border-zinc-900">
        <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Markdown</div>
        <div className="flex rounded-md border border-zinc-200 bg-zinc-50 p-0.5 text-xs dark:border-zinc-800 dark:bg-zinc-900">
          {(["write", "preview"] as const).map((t) => (
            <button
              key={t}
              className={cn(
                "rounded px-2 py-1 font-medium",
                tab === t ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950" : "text-zinc-700 dark:text-zinc-200"
              )}
              type="button"
              onClick={() => setTab(t)}
            >
              {t === "write" ? "Write" : "Preview"}
            </button>
          ))}
        </div>
      </div>
      <div className="p-3">
        {tab === "write" ? (
          <Textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder ?? "Write something…"}
            className="min-h-[160px]"
          />
        ) : (
          <div className="min-h-[160px] rounded-md border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
            {value.trim() ? (
              <MarkdownPreview markdown={value} />
            ) : (
              <div className="text-sm text-zinc-600 dark:text-zinc-400">Nothing to preview yet.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

