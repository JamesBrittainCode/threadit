"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 shadow-soft",
          title: "text-sm font-medium",
          description: "text-xs text-zinc-600 dark:text-zinc-400"
        }
      }}
    />
  );
}

