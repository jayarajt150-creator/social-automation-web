"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Filter, RefreshCw, RotateCcw, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { StatusBadge } from "@/components/shared/status-badge";
import { PlatformChip } from "@/components/shared/platform-chip";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PostPreview } from "@/components/shared/post-preview";
import { useToast } from "@/components/ui/toast";
import { getPosts, regeneratePost, resolvePost, retryPost } from "@/lib/api";
import type { Platform, Post, PostStatus } from "@/lib/types";

const statuses: PostStatus[] = ["pending", "in_progress", "submitted", "succeeded", "unknown", "failed"];
const platforms: Platform[] = ["linkedin", "instagram", "facebook"];

export function ContentView() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const postsQ = useQuery({ queryKey: ["posts"], queryFn: getPosts });
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState<Platform | "all">("all");
  const [status, setStatus] = useState<PostStatus | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selected, setSelected] = useState<Post | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: "regenerate" | "resolve" | "retry"; post: Post } | null>(null);

  useEffect(() => {
    const id = searchParams.get("post");
    if (id && postsQ.data) {
      const found = postsQ.data.find((p) => p.id === id);
      if (found) setSelected(found);
    }
  }, [searchParams, postsQ.data]);

  const mutateRefresh = () => { qc.invalidateQueries({ queryKey: ["posts"] }); qc.invalidateQueries({ queryKey: ["dashboard-stats"] }); };

  const regen = useMutation({ mutationFn: (id: string) => regeneratePost(id), onSuccess: () => { mutateRefresh(); toast({ title: "Post regenerated", variant: "success" }); }, onError: () => toast({ title: "Regeneration failed", variant: "error" }) });
  const resolve = useMutation({ mutationFn: (id: string) => resolvePost(id), onSuccess: () => { mutateRefresh(); toast({ title: "Post marked as resolved", variant: "success" }); }, onError: () => toast({ title: "Could not resolve post", variant: "error" }) });
  const retry = useMutation({ mutationFn: (id: string) => retryPost(id), onSuccess: () => { mutateRefresh(); toast({ title: "Retry queued", variant: "success" }); }, onError: () => toast({ title: "Retry failed", variant: "error" }) });

  const filtered = useMemo(() => {
    return (postsQ.data || []).filter((p) => {
      if (q && !p.topic.toLowerCase().includes(q.toLowerCase())) return false;
      if (platform !== "all" && !p.platforms.includes(platform)) return false;
      if (status !== "all" && p.status !== status) return false;
      const created = new Date(p.createdAt).getTime();
      if (from && created < new Date(from).getTime()) return false;
      if (to) { const end = new Date(to); end.setHours(23, 59, 59, 999); if (created > end.getTime()) return false; }
      return true;
    });
  }, [postsQ.data, q, platform, status, from, to]);

  const confirm = async () => {
    if (!confirmAction) return;
    const { type, post } = confirmAction;
    if (type === "regenerate") await regen.mutateAsync(post.id);
    if (type === "resolve") await resolve.mutateAsync(post.id);
    if (type === "retry") await retry.mutateAsync(post.id);
    setConfirmAction(null);
    if (selected?.id === post.id) {
      const updated = (await getPosts()).find((p) => p.id === post.id) || null;
      setSelected(updated);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Content library</h1>
        <p className="mt-1 text-muted-foreground">Review generated posts, check status, and take action when needed.</p>
      </div>

      <Card>
        <CardContent className="grid gap-3 p-4 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by topic" className="pl-9" aria-label="Search by topic" />
          </div>
          <select value={platform} onChange={(e) => setPlatform(e.target.value as Platform | "all")} className="h-10 rounded-md border border-input bg-background px-3 text-sm" aria-label="Filter by platform">
            <option value="all">All platforms</option>
            {platforms.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value as PostStatus | "all")} className="h-10 rounded-md border border-input bg-background px-3 text-sm" aria-label="Filter by status">
            <option value="all">All statuses</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <div className="flex gap-2">
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
          </div>
        </CardContent>
      </Card>

      {postsQ.isLoading ? <TableSkeleton /> : postsQ.error ? <ErrorState onRetry={() => postsQ.refetch()} /> : filtered.length === 0 ? (
        <EmptyState icon={<Filter className="size-8" />} title="No posts found" description="Try adjusting your filters, or wait for your next scheduled post to be generated." />
      ) : (
        <div className="space-y-3">
          {filtered.map((post) => (
            <Card key={post.id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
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
                <Button variant="outline" size="sm" onClick={() => setSelected(post)}>View</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)} title="Post details" side="right">
        {selected && (
          <div className="space-y-6 overflow-y-auto pb-8 pr-1 max-h-[calc(100vh-7rem)]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold">{selected.topic}</h3>
                <StatusBadge status={selected.status} />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">Created {new Date(selected.createdAt).toLocaleString()}</p>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-medium">Platform status</h4>
              {selected.results.map((r) => (
                <div key={r.platform} className="rounded-lg border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2"><PlatformChip platform={r.platform} /><StatusBadge status={r.status} /></div>
                    {r.externalUrl && <a href={r.externalUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline underline-offset-4">Open <ExternalLink className="inline size-3" /></a>}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">{r.timestamp ? new Date(r.timestamp).toLocaleString() : "No timestamp yet"}{r.message ? ` · ${r.message}` : ""}</p>
                </div>
              ))}
            </div>

            <PostPreview post={selected} />

            <div className="flex flex-wrap gap-2 border-t pt-4">
              <Button variant="outline" onClick={() => setConfirmAction({ type: "regenerate", post: selected })}>
                <RefreshCw className="size-4" aria-hidden="true" /> Regenerate
              </Button>
              {(selected.status === "unknown" || selected.status === "in_progress") && (
                <Button variant="outline" onClick={() => setConfirmAction({ type: "resolve", post: selected })}>
                  <ShieldCheck className="size-4" aria-hidden="true" /> Mark as resolved
                </Button>
              )}
              {selected.status === "failed" && (
                <Button variant="outline" onClick={() => setConfirmAction({ type: "retry", post: selected })}>
                  <RotateCcw className="size-4" aria-hidden="true" /> Retry
                </Button>
              )}
            </div>
            {(selected.status === "unknown" || selected.status === "in_progress") && (
              <p className="text-xs text-muted-foreground">"Mark as resolved" means you’ve checked the platform manually and want to clear this item from attention.</p>
            )}
          </div>
        )}
      </Sheet>

      <ConfirmDialog
        open={!!confirmAction}
        onOpenChange={(o) => !o && setConfirmAction(null)}
        title={
          confirmAction?.type === "regenerate" ? "Regenerate this post?" :
          confirmAction?.type === "resolve" ? "Mark this post as resolved?" :
          "Retry failed publishing?"
        }
        description={
          confirmAction?.type === "regenerate" ? "This will create a new draft and reset platform statuses for this post." :
          confirmAction?.type === "resolve" ? "Use this only after you’ve checked the platform manually. It will clear the attention state." :
          "This will retry only the failed platform results."
        }
        confirmLabel={confirmAction?.type === "regenerate" ? "Regenerate" : confirmAction?.type === "resolve" ? "Mark resolved" : "Retry"}
        onConfirm={confirm}
        loading={regen.isPending || resolve.isPending || retry.isPending}
      />
    </div>
  );
}
