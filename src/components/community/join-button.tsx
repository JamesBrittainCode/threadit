"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function JoinButton({
  communityId,
  initialJoined
}: {
  communityId: string;
  initialJoined: boolean;
}) {
  const [joined, setJoined] = React.useState(initialJoined);
  const [pending, startTransition] = React.useTransition();

  return (
    <Button
      variant={joined ? "secondary" : "default"}
      disabled={pending}
      onClick={() => {
        const prev = joined;
        setJoined(!prev);
        startTransition(async () => {
          const res = await fetch("/api/community/join", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ communityId })
          });
          if (!res.ok) {
            setJoined(prev);
            toast.error("Could not update membership", { description: "Please log in and try again." });
          }
        });
      }}
    >
      {joined ? "Joined" : "Join"}
    </Button>
  );
}

