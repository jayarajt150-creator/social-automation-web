import { AlertCircle, CheckCircle2, Clock3, HelpCircle, LoaderCircle, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { PostStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusMap: Record<
  PostStatus,
  { label: string; variant: "warning" | "info" | "success" | "danger" | "muted"; icon: React.ComponentType<{ className?: string }> }
> = {
  pending: { label: "Pending", variant: "warning", icon: Clock3 },
  in_progress: { label: "In progress", variant: "info", icon: LoaderCircle },
  submitted: { label: "Submitted", variant: "info", icon: Send },
  succeeded: { label: "Succeeded", variant: "success", icon: CheckCircle2 },
  unknown: { label: "Unknown", variant: "warning", icon: HelpCircle },
  failed: { label: "Failed", variant: "danger", icon: AlertCircle },
};

export function StatusBadge({ status, className }: { status: PostStatus; className?: string }) {
  const cfg = statusMap[status];
  const Icon = cfg.icon;
  return (
    <Badge variant={cfg.variant} className={cn("whitespace-nowrap", className)}>
      <Icon className={cn("size-3.5", status === "in_progress" && "animate-spin")} aria-hidden="true" />
      <span>{cfg.label}</span>
    </Badge>
  );
}

export function getStatusLabel(status: PostStatus) {
  return statusMap[status].label;
}
