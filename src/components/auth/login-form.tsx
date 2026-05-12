"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export function LoginForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const supabase = React.useMemo(() => createSupabaseBrowserClient(), []);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = schema.safeParse({ email, password });
        if (!parsed.success) {
          toast.error("Invalid details", { description: "Enter a valid email and an 8+ character password." });
          return;
        }

        startTransition(async () => {
          const { error } =
            mode === "login"
              ? await supabase.auth.signInWithPassword(parsed.data)
              : await supabase.auth.signUp(parsed.data);

          if (error) {
            toast.error("Authentication failed", { description: error.message });
            return;
          }

          router.push("/");
          router.refresh();
        });
      }}
    >
      <div>
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Email</label>
        <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" />
      </div>
      <div>
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Password</label>
        <Input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </div>

      <Button className="w-full" type="submit" disabled={pending}>
        {mode === "login" ? "Log in" : "Create account"}
      </Button>

      <div className="pt-2 text-center text-xs text-zinc-600 dark:text-zinc-400">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link className="font-medium text-zinc-900 hover:underline dark:text-zinc-50" href="/signup">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link className="font-medium text-zinc-900 hover:underline dark:text-zinc-50" href="/login">
              Log in
            </Link>
          </>
        )}
      </div>
    </form>
  );
}

