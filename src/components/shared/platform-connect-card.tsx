"use client";

import { Plug, Unplug } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Platform, PlatformConnection } from "@/lib/types";
import { FacebookIcon, InstagramIcon, LinkedInIcon } from "./brand-icons";

const meta: Record<Platform, { label: string; icon: React.ComponentType<{ className?: string }>; note?: string }> = {
  linkedin: { label: "LinkedIn", icon: LinkedInIcon },
  instagram: { label: "Instagram", icon: InstagramIcon, note: "Instagram requires a Business or Creator account." },
  facebook: { label: "Facebook Page", icon: FacebookIcon },
};

function statusBadge(status: PlatformConnection["status"]) {
  if (status === "connected") return <Badge variant="success">Connected</Badge>;
  if (status === "needs_reconnect") return <Badge variant="warning">Needs reconnect</Badge>;
  return <Badge variant="muted">Not connected</Badge>;
}

export function PlatformConnectCard({
  connection,
  onConnect,
  onDisconnect,
  loading,
}: {
  connection: PlatformConnection;
  onConnect: (platform: Platform) => void;
  onDisconnect: (platform: Platform) => void;
  loading?: boolean;
}) {
  const cfg = meta[connection.platform];
  const Icon = cfg.icon;
  const connected = connection.status === "connected";
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-muted p-2.5 text-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium">{cfg.label}</p>
              {statusBadge(connection.status)}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {connection.accountName ? `Connected as ${connection.accountName}` : "No account connected yet."}
            </p>
            {cfg.note && <p className="mt-1 text-xs text-muted-foreground">{cfg.note}</p>}
          </div>
        </div>
        <div className="flex gap-2">
          {connected ? (
            <Button variant="outline" onClick={() => onDisconnect(connection.platform)} disabled={loading}>
              <Unplug className="size-4" aria-hidden="true" /> Disconnect
            </Button>
          ) : (
            <Button onClick={() => onConnect(connection.platform)} disabled={loading}>
              <Plug className="size-4" aria-hidden="true" /> {connection.status === "needs_reconnect" ? "Reconnect" : "Connect"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
