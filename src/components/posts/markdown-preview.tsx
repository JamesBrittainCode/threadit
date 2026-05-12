import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/components/ui/cn";

export function MarkdownPreview({ markdown, compact }: { markdown: string; compact?: boolean }) {
  return (
    <div className={cn("prose prose-zinc max-w-none dark:prose-invert", compact ? "prose-sm" : "")}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
    </div>
  );
}

