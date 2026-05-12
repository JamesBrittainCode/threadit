"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function SettingsForm({
  profile
}: {
  profile: {
    username: string;
    display_name: string | null;
    bio: string | null;
    is_profile_public: boolean;
    is_saved_public: boolean;
  };
}) {
  const [displayName, setDisplayName] = React.useState(profile.display_name ?? "");
  const [bio, setBio] = React.useState(profile.bio ?? "");
  const [isProfilePublic, setIsProfilePublic] = React.useState(profile.is_profile_public);
  const [isSavedPublic, setIsSavedPublic] = React.useState(profile.is_saved_public);
  const [pending, startTransition] = React.useTransition();

  return (
    <form
      className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-soft dark:border-zinc-900 dark:bg-zinc-950"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const res = await fetch("/api/profile/update", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              display_name: displayName.trim() || null,
              bio: bio.trim() || null,
              is_profile_public: isProfilePublic,
              is_saved_public: isSavedPublic
            })
          });
          const json = (await res.json()) as { ok?: boolean; error?: string };
          if (!res.ok || !json.ok) {
            toast.error("Could not update profile", { description: json.error ?? "Please try again." });
            return;
          }
          toast.success("Saved");
        });
      }}
    >
      <div>
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Username</label>
        <Input value={`u/${profile.username}`} disabled className="mt-1" />
      </div>
      <div>
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Display name</label>
        <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="mt-1" />
      </div>
      <div>
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Bio</label>
        <Textarea value={bio} onChange={(e) => setBio(e.target.value)} className="mt-1" />
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={isProfilePublic} onChange={(e) => setIsProfilePublic(e.target.checked)} />
          Public profile
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={isSavedPublic} onChange={(e) => setIsSavedPublic(e.target.checked)} />
          Public saved items
        </label>
      </div>
      <Button type="submit" disabled={pending}>
        Save changes
      </Button>
    </form>
  );
}

