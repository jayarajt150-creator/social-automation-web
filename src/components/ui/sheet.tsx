"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sheet({
  open,
  onOpenChange,
  title,
  children,
  side = "left",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
  side?: "left" | "right";
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/60" onClick={() => onOpenChange(false)} />
      <div
        className={cn(
          "absolute top-0 bottom-0 w-[min(85vw,320px)] border bg-card p-5 shadow-xl",
          side === "left" ? "left-0 border-r" : "right-0 border-l",
        )}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold">{title}</h2>
          <button type="button" onClick={() => onOpenChange(false)} className="rounded-md p-1 text-muted-foreground hover:bg-accent" aria-label="Close menu">
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
