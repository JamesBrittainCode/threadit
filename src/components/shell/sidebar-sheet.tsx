"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import { Sheet, SheetBody, SheetHeader } from "@/components/ui/sheet";
import { SidebarClient } from "@/components/shell/sidebar-client";
import { Button } from "@/components/ui/button";

export function SidebarSheet() {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <Button variant="ghost" className="md:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
        <Menu className="h-5 w-5" />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetHeader>
          <div className="text-sm font-semibold">Navigation</div>
        </SheetHeader>
        <SheetBody>
          <SidebarClient onNavigate={() => setOpen(false)} />
        </SheetBody>
      </Sheet>
    </>
  );
}

