import { cn } from "@/lib/utils";
import type { Platform } from "@/lib/types";
import { FacebookIcon, InstagramIcon, LinkedInIcon } from "./brand-icons";

const platformMap: Record<Platform, { label: string; icon: React.ComponentType<{ className?: string }>; className: string }> = {
  linkedin: { label: "LinkedIn", icon: LinkedInIcon, className: "bg-sky-500/10 text-sky-300 border-sky-500/20" },
  instagram: { label: "Instagram", icon: InstagramIcon, className: "bg-pink-500/10 text-pink-300 border-pink-500/20" },
  facebook: { label: "Facebook", icon: FacebookIcon, className: "bg-blue-500/10 text-blue-300 border-blue-500/20" },
};

export function PlatformChip({ platform, className }: { platform: Platform; className?: string }) {
  const cfg = platformMap[platform];
  const Icon = cfg.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", cfg.className, className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {cfg.label}
    </span>
  );
}

export function platformLabel(platform: Platform) {
  return platformMap[platform].label;
}
