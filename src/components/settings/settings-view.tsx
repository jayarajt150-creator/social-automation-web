"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Dialog } from "@/components/ui/dialog";
import { ApiKeyInput } from "@/components/shared/api-key-input";
import { PlatformConnectCard } from "@/components/shared/platform-connect-card";
import { ErrorState } from "@/components/shared/error-state";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import { useToast } from "@/components/ui/toast";
import {
  connectPlatform, deleteApiKey, disconnectPlatform, getApiKey, getConnections, getNiche, getNotifications, getPillars, getProfile, getVoice,
  saveApiKey, saveNiche, saveNotifications, savePillars, saveVoice, testApiKey,
} from "@/lib/api";
import type { ContentPillar, PlatformConnection, Tone } from "@/lib/types";

const tones: Tone[] = ["Professional", "Friendly", "Bold", "Educational", "Witty"];

export function SettingsView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-muted-foreground">Manage your profile, content preferences, accounts, and automation controls.</p>
      </div>
      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="niche">Niche and pillars</TabsTrigger>
          <TabsTrigger value="voice">Voice</TabsTrigger>
          <TabsTrigger value="accounts">Accounts</TabsTrigger>
          <TabsTrigger value="api-key">API key</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="danger">Danger zone</TabsTrigger>
        </TabsList>
        <TabsContent value="profile"><ProfileTab /></TabsContent>
        <TabsContent value="niche"><NicheTab /></TabsContent>
        <TabsContent value="voice"><VoiceTab /></TabsContent>
        <TabsContent value="accounts"><AccountsTab /></TabsContent>
        <TabsContent value="api-key"><ApiKeyTab /></TabsContent>
        <TabsContent value="notifications"><NotificationsTab /></TabsContent>
        <TabsContent value="danger"><DangerTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function ProfileTab() {
  const q = useQuery({ queryKey: ["profile"], queryFn: getProfile });
  if (q.isLoading) return <CardSkeleton />;
  if (q.error || !q.data) return <ErrorState onRetry={() => q.refetch()} />;
  return (
    <Card><CardHeader><CardTitle>Profile</CardTitle><CardDescription>Your basic account details.</CardDescription></CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label>Name</Label><Input value={q.data.name} readOnly /></div>
        <div className="space-y-2"><Label>Email</Label><Input value={q.data.email} readOnly /></div>
      </CardContent>
    </Card>
  );
}

function NicheTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const nicheQ = useQuery({ queryKey: ["niche"], queryFn: getNiche });
  const pillarsQ = useQuery({ queryKey: ["pillars"], queryFn: getPillars });
  const [niche, setNiche] = useState("");
  const [pillars, setPillars] = useState<ContentPillar[]>([]);
  useEffect(() => { if (nicheQ.data) setNiche(nicheQ.data.niche); }, [nicheQ.data]);
  useEffect(() => { if (pillarsQ.data) setPillars(pillarsQ.data); }, [pillarsQ.data]);
  const save = useMutation({
    mutationFn: async () => { await saveNiche({ niche: niche.trim() }); await savePillars(pillars); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["niche"] }); qc.invalidateQueries({ queryKey: ["pillars"] }); toast({ title: "Niche and pillars saved", variant: "success" }); },
  });
  if (nicheQ.isLoading || pillarsQ.isLoading) return <CardSkeleton />;
  return (
    <Card><CardHeader><CardTitle>Niche and pillars</CardTitle><CardDescription>Define what you talk about and the themes you rotate through.</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2"><Label htmlFor="settings-niche">Niche</Label><Input id="settings-niche" value={niche} onChange={(e) => setNiche(e.target.value)} /></div>
        <div className="space-y-3">
          <Label>Content pillars</Label>
          {pillars.map((p, i) => (
            <div key={p.id} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_1fr_auto]">
              <Input value={p.name} onChange={(e) => setPillars(pillars.map((x) => x.id === p.id ? { ...x, name: e.target.value } : x))} placeholder="Pillar name" aria-label={`Pillar ${i + 1} name`} />
              <Input value={p.description || ""} onChange={(e) => setPillars(pillars.map((x) => x.id === p.id ? { ...x, description: e.target.value } : x))} placeholder="Description (optional)" aria-label={`Pillar ${i + 1} description`} />
              <Button variant="ghost" size="icon" aria-label={`Remove pillar ${i + 1}`} onClick={() => setPillars(pillars.filter((x) => x.id !== p.id))} disabled={pillars.length === 1}><Trash2 className="size-4" /></Button>
            </div>
          ))}
          <Button variant="outline" onClick={() => setPillars([...pillars, { id: Math.random().toString(36).slice(2), name: "", description: "" }])} disabled={pillars.length >= 5}>Add pillar</Button>
        </div>
        <Button onClick={() => save.mutate()} disabled={save.isPending}><Save className="size-4" /> {save.isPending ? "Saving..." : "Save changes"}</Button>
      </CardContent>
    </Card>
  );
}

function VoiceTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["voice"], queryFn: getVoice });
  const [tone, setTone] = useState<Tone>("Professional");
  const [audience, setAudience] = useState("");
  const [brandFooter, setBrandFooter] = useState("YOUR NAME | BRAND");
  useEffect(() => { if (q.data) { setTone(q.data.tone); setAudience(q.data.audience); setBrandFooter(q.data.brandFooter); } }, [q.data]);
  const save = useMutation({ mutationFn: () => saveVoice({ tone, audience, brandFooter }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["voice"] }); toast({ title: "Voice saved", variant: "success" }); } });
  if (q.isLoading) return <CardSkeleton />;
  return (
    <Card><CardHeader><CardTitle>Voice and style</CardTitle><CardDescription>Control how your content sounds.</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2"><Label>Tone</Label><div className="flex flex-wrap gap-2">{tones.map((t) => <button key={t} type="button" onClick={() => setTone(t)} className={`rounded-full border px-3 py-1.5 text-sm ${tone === t ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent"}`}>{t}</button>)}</div></div>
        <div className="space-y-2"><Label htmlFor="settings-audience">Audience</Label><Textarea id="settings-audience" value={audience} onChange={(e) => setAudience(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="settings-brand">Brand footer</Label><Input id="settings-brand" value={brandFooter} onChange={(e) => setBrandFooter(e.target.value)} /></div>
        <Button onClick={() => save.mutate()} disabled={save.isPending}><Save className="size-4" /> {save.isPending ? "Saving..." : "Save changes"}</Button>
      </CardContent>
    </Card>
  );
}

function AccountsTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["connections"], queryFn: getConnections });
  const [loading, setLoading] = useState<string | null>(null);
  const onConnect = async (p: PlatformConnection["platform"]) => { setLoading(p); try { await connectPlatform(p); qc.invalidateQueries({ queryKey: ["connections"] }); toast({ title: "Account connected", variant: "success" }); } finally { setLoading(null); } };
  const onDisconnect = async (p: PlatformConnection["platform"]) => { setLoading(p); try { await disconnectPlatform(p); qc.invalidateQueries({ queryKey: ["connections"] }); toast({ title: "Account disconnected", description: "Future posts to this platform are stopped. Existing posts are not deleted." }); } finally { setLoading(null); } };
  if (q.isLoading) return <CardSkeleton />;
  return (
    <Card><CardHeader><CardTitle>Connected accounts</CardTitle><CardDescription>Disconnecting an account stops future posts but does not delete existing posts.</CardDescription></CardHeader>
      <CardContent className="space-y-4">{q.data?.map((c) => <PlatformConnectCard key={c.platform} connection={c} onConnect={onConnect} onDisconnect={onDisconnect} loading={loading === c.platform} />)}</CardContent>
    </Card>
  );
}

function ApiKeyTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["api-key"], queryFn: getApiKey });
  const [key, setKey] = useState("");
  const [test, setTest] = useState<{ ok: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const save = useMutation({ mutationFn: () => saveApiKey(key.trim()), onSuccess: (d) => { setKey(""); setTest(null); qc.invalidateQueries({ queryKey: ["api-key"] }); toast({ title: "API key saved", description: `Saved key ending in ${d.last4}`, variant: "success" }); } });
  if (q.isLoading) return <CardSkeleton />;
  return (
    <Card><CardHeader><CardTitle>Gemini API key</CardTitle><CardDescription>Your key is stored encrypted and used only to generate your content.</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        <ApiKeyInput value={key} onChange={(v) => { setKey(v); setTest(null); }} configuredLast4={q.data?.last4} />
        <p className="text-sm text-muted-foreground">Get a key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Google AI Studio <ExternalLink className="inline size-3.5" /></a>.</p>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={async () => { setTesting(true); setTest(await testApiKey(key)); setTesting(false); }} disabled={testing || !key.trim()}>{testing ? "Testing..." : "Test key"}</Button>
          <Button onClick={() => save.mutate()} disabled={save.isPending || !key.trim()}>{save.isPending ? "Saving..." : "Save key"}</Button>
          {test && <p className={`text-sm ${test.ok ? "text-emerald-400" : "text-red-400"}`}>{test.message}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function NotificationsTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["notifications"], queryFn: getNotifications });
  const [form, setForm] = useState({ success: true, failure: true, dailySummary: false, webhookUrl: "" });
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (q.data) setForm({ ...q.data, webhookUrl: q.data.webhookUrl || "" }); }, [q.data]);
  const save = useMutation({
    mutationFn: async () => {
      if (form.webhookUrl && !/^https:\/\/.+/.test(form.webhookUrl)) { setError("Webhook URL must start with https://"); throw new Error("invalid"); }
      setError(null);
      await saveNotifications(form);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["notifications"] }); toast({ title: "Notifications saved", variant: "success" }); },
    onError: (e: any) => { if (e?.message !== "invalid") toast({ title: "Could not save notifications", variant: "error" }); },
  });
  if (q.isLoading) return <CardSkeleton />;
  return (
    <Card><CardHeader><CardTitle>Notifications</CardTitle><CardDescription>Choose when you want to hear from us.</CardDescription></CardHeader>
      <CardContent className="space-y-5">
        {([["success", "Success notifications"], ["failure", "Failure notifications"], ["dailySummary", "Daily summary"]] as const).map(([key, label]) => (
          <div key={key} className="flex items-center justify-between gap-4 rounded-lg border p-4">
            <div><p className="font-medium">{label}</p><p className="text-sm text-muted-foreground">{label === "Daily summary" ? "Get a daily digest of activity." : `Get notified when posts ${key === "success" ? "publish successfully" : "need attention"}.`}</p></div>
            <Switch checked={form[key]} onCheckedChange={(v) => setForm({ ...form, [key]: v })} label={label} />
          </div>
        ))}
        <div className="space-y-2"><Label htmlFor="webhook">Webhook URL (optional)</Label><Input id="webhook" value={form.webhookUrl} onChange={(e) => setForm({ ...form, webhookUrl: e.target.value })} placeholder="https://example.com/webhook" />{error && <p className="text-sm text-red-400">{error}</p>}</div>
        <Button onClick={() => save.mutate()} disabled={save.isPending}><Save className="size-4" /> {save.isPending ? "Saving..." : "Save notifications"}</Button>
      </CardContent>
    </Card>
  );
}

function DangerTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState<null | { title: string; description: string; action: () => Promise<void> }>(null);
  const [text, setText] = useState("");
  const runDanger = async (action: () => Promise<void>, success: string) => {
    await action();
    qc.invalidateQueries();
    toast({ title: success, variant: "success" });
    setConfirm(null); setText("");
  };
  return (
    <Card className="border-red-500/20"><CardHeader><CardTitle className="text-red-400">Danger zone</CardTitle><CardDescription>These actions are destructive. Each requires typing DELETE to confirm.</CardDescription></CardHeader>
      <CardContent className="space-y-3">
        <DangerRow title="Disconnect all accounts" description="Stops future posts to all platforms. Existing posts are not deleted." button="Disconnect all" onClick={() => { setText(""); setConfirm({ title: "Disconnect all accounts", description: "This will disconnect every platform. Future posts will stop, but existing posts will not be deleted.", action: async () => { for (const p of ["linkedin","instagram","facebook"] as const) await disconnectPlatform(p); } }); }} />
        <DangerRow title="Delete API key" description="Removes your saved Gemini key. Content generation will stop until you add a new one." button="Delete key" onClick={() => { setText(""); setConfirm({ title: "Delete API key", description: "This removes your saved Gemini API key from the app.", action: async () => { await deleteApiKey(); } }); }} />
        <DangerRow title="Delete account" description="Permanently removes your account and settings from this demo." button="Delete account" onClick={() => { setText(""); setConfirm({ title: "Delete account", description: "This is a demo action. In production, this would permanently delete your account and data.", action: async () => { await deleteApiKey(); for (const p of ["linkedin","instagram","facebook"] as const) await disconnectPlatform(p); } }); }} />
      </CardContent>
      <Dialog open={!!confirm} onOpenChange={(o) => { if (!o) { setConfirm(null); setText(""); } }} title={confirm?.title || ""} description={confirm?.description}>
        <div className="space-y-4">
          <div className="space-y-2"><Label htmlFor="delete-confirm">Type DELETE to confirm</Label><Input id="delete-confirm" value={text} onChange={(e) => setText(e.target.value)} placeholder="DELETE" /></div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => { setConfirm(null); setText(""); }}>Cancel</Button>
            <Button variant="destructive" disabled={text !== "DELETE"} onClick={() => confirm && runDanger(confirm.action, `${confirm.title} completed`)}>Confirm</Button>
          </div>
        </div>
      </Dialog>
    </Card>
  );
}

function DangerRow({ title, description, button, onClick }: { title: string; description: string; button: string; onClick: () => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div><p className="font-medium">{title}</p><p className="text-sm text-muted-foreground">{description}</p></div>
      <Button variant="destructive" onClick={onClick}>{button}</Button>
    </div>
  );
}
