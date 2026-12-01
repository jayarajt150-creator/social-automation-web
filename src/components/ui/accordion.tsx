"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface AccordionItemProps {
  value: string;
  trigger: React.ReactNode;
  children: React.ReactNode;
}

export function Accordion({ items, className }: { items: AccordionItemProps[]; className?: string }) {
  const [open, setOpen] = React.useState<string | null>(null);
  return (
    <div className={cn("divide-y divide-border rounded-xl border", className)}>
      {items.map((item) => {
        const isOpen = open === item.value;
        const contentId = `accordion-content-${item.value}`;
        const triggerId = `accordion-trigger-${item.value}`;
        return (
          <div key={item.value}>
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={contentId}
                onClick={() => setOpen(isOpen ? null : item.value)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium hover:bg-accent/40"
              >
                <span>{item.trigger}</span>
                <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
              </button>
            </h3>
            <div
              id={contentId}
              role="region"
              aria-labelledby={triggerId}
              hidden={!isOpen}
              className="px-5 pb-4 text-sm text-muted-foreground"
            >
              {item.children}
            </div>
          </div>
        );
      })}
    </div>
  );
}
