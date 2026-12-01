"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, AlertTriangle, CalendarClock, CheckCircle2, Pause, Play, Plus } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { PlatformChip } from "@/components/shared/platform-chip";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { getAutomation, getConnections, getDashboardStats, getPosts, getSchedule, setAutomationPaused } from "@/lib/api";
import { formatSchedulePreview } from "@/lib/schedule";

export function DashboardView() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [confirmPause, setConfirmPause] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); }, []);
  const statsQ = useQuery({ queryKey: ["dashboard-stats"], queryFn: getDashboardStats });
  const postsQ = useQuery({ queryKey: ["posts"], queryFn: getPosts });
  const connectionsQ = useQuery({ queryKey: ["connections"], queryFn: getConnections });
  const automationQ = useQuery({ queryKey: ["automation"], queryFn: getAutomation });
  const scheduleQ = useQuery({ queryKey: ["schedule"], queryFn: getSchedule });

  const pauseMutation = useMutation({
    mutationFn: (paused: boolean) => setAutomationPaused(paused),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["automation"] });
      toast({ title: data.paused ? "Automation paused" : "Automation resumed", variant: "success" });
    },
    onError: () => toast({ title: "Could not update automation", variant: "error" }),
  });

  const loading = statsQ.isLoading || postsQ.isLoading || connectionsQ.isLoading || automationQ.isLoading || scheduleQ.isLoading;
  const error = statsQ.error || postsQ.error || connectionsQ.error || automationQ.error || scheduleQ.error;

  const nextPreview = useMemo(() => {
    if (!scheduleQ.data) return "No schedule configured yet.";
    if (!now) return "Calculating next post...";
    return formatSchedulePreview(scheduleQ.data, 1, now);
  }, [scheduleQ.data, now]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}</div>
        <CardSkeleton />
      </div>
    );
  }

  if (error) {
    return <ErrorState message="We couldn't load your dashboard." onRetry={() => { statsQ.refetch(); postsQ.refetch(); connectionsQ.refetch(); automationQ.refetch(); scheduleQ.refetch(); }} />;
  }

  const stats = statsQ.data!;
  const posts = postsQ.data!.slice(0, 5);
  const connections = connectionsQ.data!;
  const paused = automationQ.data?.paused ?? false;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">{nextPreview}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={paused ? "rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-400" : "rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-400"}>
            {paused ? "Paused" : "Active"}
          </span>
          <Button variant="outline" onClick={() => setConfirmPause(true)}>
            {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
            {paused ? "Resume automation" : "Pause automation"}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Posts this week" value={stats.postsThisWeek} icon={CalendarClock} />
        <StatCard title="Succeeded" value={stats.succeeded} icon={CheckCircle2} />
        <StatCard title="Pending" value={stats.pending} icon={Activity} />
        <StatCard title="Needs attention" value={stats.needsAttention} icon={AlertTriangle} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Connected accounts</CardTitle>
          <CardDescription>Platform status at a glance.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {connections.map((c) => (
            <div key={c.platform} className="flex items-center gap-2 rounded-lg border bg-background/30 px-3 py-2">
              <PlatformChip platform={c.platform} />
              <span className="text-xs text-muted-foreground">
                {c.status === "connected" ? "Connected" : c.status === "needs_reconnect" ? "Needs reconnect" : "Not connected"}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest generated and published content.</CardDescription>
          </div>
          <Link href="/content" className={buttonVariants({ variant: "outline" })}>View all</Link>
        </CardHeader>
        <CardContent>
          {posts.length === 0 ? (
            <EmptyState
              icon={<CalendarClock className="size-8" />}
              title="No posts yet"
              description="Once your automation runs, generated posts and their status will show up here."
              action={<Link href="/onboarding" className={buttonVariants()}><Plus className="size-4" />Complete setup</Link>}
            />
          ) : (
            <div className="space-y-3">
              {posts.map((post) => (
                <div key={post.id} className="flex flex-col gap-3 rounded-lg border bg-background/20 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{post.topic}</p>
                      <StatusBadge status={post.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {post.platforms.map((p) => <PlatformChip key={p} platform={p} />)}
                      <span>{new Date(post.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                  <Link href={`/content?post=${post.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>View</Link>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmPause}
        onOpenChange={setConfirmPause}
        title={paused ? "Resume automation?" : "Pause automation?"}
        description={paused ? "Your scheduled posts will start running again." : "Scheduled posts will be paused until you resume. You can resume anytime."}
        confirmLabel={paused ? "Resume" : "Pause"}
        onConfirm={async () => {
          await pauseMutation.mutateAsync(!paused);
          setConfirmPause(false);
        }}
        loading={pauseMutation.isPending}
      />
    </div>
  );
}

function StatCard({ title, value, icon: Icon }: { title: string; value: number; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
        </div>
        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  );
}
