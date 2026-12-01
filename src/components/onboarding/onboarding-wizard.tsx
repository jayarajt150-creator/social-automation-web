"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  GripVertical,
  Plus,
  Rocket,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StepIndicator } from "@/components/shared/step-indicator";
import { PlatformConnectCard } from "@/components/shared/platform-connect-card";
import { ApiKeyInput } from "@/components/shared/api-key-input";
import { useToast } from "@/components/ui/toast";
import {
  connectPlatform,
  disconnectPlatform,
  getConnections,
  saveApiKey,
  saveNiche,
  savePillars,
  saveSchedule,
  saveVoice,
  setAutomationPaused,
  testApiKey,
} from "@/lib/api";
import type { PlatformConnection, Tone } from "@/lib/types";
import { DAY_OPTIONS, TIMEZONE_OPTIONS, formatSchedulePreview } from "@/lib/schedule";
import { onboardingSchema, type OnboardingValues } from "@/lib/validation";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "pulse-onboarding-draft";

const schema = onboardingSchema;
type FormValues = OnboardingValues;

const steps = [
  { id: "niche", label: "Niche" },
  { id: "pillars", label: "Pillars" },
  { id: "voice", label: "Voice" },
  { id: "accounts", label: "Accounts" },
  { id: "api-key", label: "API key" },
  { id: "schedule", label: "Schedule" },
  { id: "review", label: "Review" },
];

const nicheSuggestions = ["B2B SaaS", "Fitness coaching", "Personal finance", "Real estate", "E-commerce"];

const tones: Tone[] = ["Professional", "Friendly", "Bold", "Educational", "Witty"];

const defaultConnections: PlatformConnection[] = [
  { platform: "linkedin", status: "not_connected" },
  { platform: "instagram", status: "not_connected" },
  { platform: "facebook", status: "not_connected" },
];

function createId() {
  return Math.random().toString(36).slice(2, 10);
}

export function OnboardingWizard() {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [connections, setConnections] = useState<PlatformConnection[]>(defaultConnections);
  const [connectLoading, setConnectLoading] = useState<string | null>(null);
  const [savedKeyLast4, setSavedKeyLast4] = useState<string | undefined>();
  const [keyTest, setKeyTest] = useState<{ ok: boolean; message: string } | null>(null);
  const [testingKey, setTestingKey] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const hydrated = useRef(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      niche: "",
      pillars: [{ id: "pillar-1", name: "", description: "" }],
      tone: "Professional",
      audience: "",
      brandFooter: "YOUR NAME | BRAND",
      scheduleDays: [2, 4],
      scheduleTime: "17:00",
      timezone: "UTC",
      apiKey: "",
    },
  });

  const { fields, append, remove, move } = useFieldArray({ control: form.control, name: "pillars" });
  const values = form.watch();

  useEffect(() => {
    getConnections().then(setConnections).catch(() => {});
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.values) {
          form.reset({
            ...form.getValues(),
            ...parsed.values,
            apiKey: "", // never restore raw key
          });
        }
        if (typeof parsed?.step === "number") setStep(Math.min(Math.max(parsed.step, 0), steps.length - 1));
        if (parsed?.savedKeyLast4) setSavedKeyLast4(parsed.savedKeyLast4);
      }
    } catch {
      // ignore bad draft
    } finally {
      hydrated.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && !localStorage.getItem(STORAGE_KEY)) {
      form.setValue("timezone", tz);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const subscription = form.watch((v) => {
      if (!hydrated.current) return;
      const { apiKey: _key, ...rest } = v as FormValues;
      const payload = { step, values: rest, savedKeyLast4 };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    });
    return () => subscription.unsubscribe();
  }, [form, step, savedKeyLast4]);

  useEffect(() => {
    if (!hydrated.current) return;
    const { apiKey: _key, ...rest } = form.getValues();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, values: rest, savedKeyLast4 }));
  }, [step, savedKeyLast4, form]);

  const schedulePreview = useMemo(
    () =>
      formatSchedulePreview(
        { days: values.scheduleDays || [], time: values.scheduleTime || "17:00", timezone: values.timezone || "UTC" },
        3,
        new Date(),
      ),
    [values.scheduleDays, values.scheduleTime, values.timezone],
  );

  async function validateStep(current: number): Promise<boolean> {
    if (current === 0) return form.trigger("niche");
    if (current === 1) return form.trigger("pillars");
    if (current === 2) return form.trigger(["tone", "audience", "brandFooter"]);
    if (current === 4) {
      const key = form.getValues("apiKey")?.trim();
      if (!key && !savedKeyLast4) {
        form.setError("apiKey", { message: "Enter your Gemini API key to continue" });
        return false;
      }
      if (key && key.length < 20) {
        form.setError("apiKey", { message: "API key looks too short" });
        return false;
      }
      return true;
    }
    if (current === 5) return form.trigger(["scheduleDays", "scheduleTime", "timezone"]);
    return true;
  }

  async function next() {
    const ok = await validateStep(step);
    if (!ok) return;
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function onConnect(platform: PlatformConnection["platform"]) {
    setConnectLoading(platform);
    try {
      const updated = await connectPlatform(platform);
      setConnections((prev) => prev.map((c) => (c.platform === platform ? updated : c)));
      toast({ title: "Account connected", description: `${updated.platform} is ready for publishing.` , variant: "success" });
    } catch {
      toast({ title: "Connection failed", description: "Please try again.", variant: "error" });
    } finally {
      setConnectLoading(null);
    }
  }

  async function onDisconnect(platform: PlatformConnection["platform"]) {
    setConnectLoading(platform);
    try {
      const updated = await disconnectPlatform(platform);
      setConnections((prev) => prev.map((c) => (c.platform === platform ? updated : c)));
      toast({ title: "Account disconnected", description: "Future posts to this platform are stopped. Existing posts are not deleted." });
    } finally {
      setConnectLoading(null);
    }
  }

  async function handleTestKey() {
    const key = form.getValues("apiKey")?.trim() || "";
    if (!key) {
      setKeyTest({ ok: false, message: "Enter a key to test it." });
      return;
    }
    setTestingKey(true);
    setKeyTest(null);
    try {
      const result = await testApiKey(key);
      setKeyTest(result);
    } finally {
      setTestingKey(false);
    }
  }

  async function launch() {
    setLaunching(true);
    try {
      const v = form.getValues();
      const key = v.apiKey?.trim();
      if (key) {
        const saved = await saveApiKey(key);
        setSavedKeyLast4(saved.last4);
        form.setValue("apiKey", "");
      }
      await saveNiche({ niche: v.niche.trim() });
      await savePillars(v.pillars.map((p) => ({ ...p, name: p.name.trim(), description: p.description?.trim() || undefined })));
      await saveVoice({ tone: v.tone, audience: v.audience.trim(), brandFooter: v.brandFooter.trim() });
      await saveSchedule({ days: v.scheduleDays, time: v.scheduleTime, timezone: v.timezone });
      await setAutomationPaused(false);
      localStorage.removeItem(STORAGE_KEY);
      toast({ title: "Automation launched", description: "Your setup is saved. You can monitor activity from the dashboard.", variant: "success" });
      setStep(steps.length - 1);
      // leave user on review with success state
      window.location.href = "/dashboard";
    } catch {
      toast({ title: "Could not launch automation", description: "Please check your inputs and try again.", variant: "error" });
    } finally {
      setLaunching(false);
    }
  }

  const progress = ((step + 1) / steps.length) * 100;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 space-y-4">
        <div>
          <p className="text-sm font-medium text-primary">Onboarding</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Set up your automation</h1>
          <p className="mt-2 text-muted-foreground">A few details now, so your content stays on-brand later.</p>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
        <StepIndicator steps={steps} current={step} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{steps[step].label}</CardTitle>
          <CardDescription>{stepDescription(step)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 0 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="niche">Your niche</Label>
                <Input id="niche" placeholder="e.g. B2B SaaS" {...form.register("niche")} />
                {form.formState.errors.niche && <p className="text-sm text-red-400">{form.formState.errors.niche.message}</p>}
              </div>
              <div>
                <p className="mb-2 text-sm text-muted-foreground">Suggestions</p>
                <div className="flex flex-wrap gap-2">
                  {nicheSuggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => form.setValue("niche", s, { shouldValidate: true })}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-sm hover:bg-accent",
                        values.niche === s && "border-primary bg-primary/10 text-primary",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="rounded-lg border bg-background/30 p-4"
                  draggable
                  onDragStart={() => setDragId(field.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (!dragId || dragId === field.id) return;
                    const from = fields.findIndex((f) => f.id === dragId);
                    const to = fields.findIndex((f) => f.id === field.id);
                    if (from >= 0 && to >= 0) move(from, to);
                    setDragId(null);
                  }}
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <GripVertical className="size-4" aria-hidden="true" />
                      <span>Pillar {index + 1}</span>
                    </div>
                    <Button variant="ghost" size="icon" aria-label={`Remove pillar ${index + 1}`} onClick={() => remove(index)} disabled={fields.length === 1}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor={`pillar-name-${field.id}`}>Name</Label>
                      <Input id={`pillar-name-${field.id}`} {...form.register(`pillars.${index}.name`)} placeholder="e.g. Product education" />
                      {form.formState.errors.pillars?.[index]?.name && <p className="text-sm text-red-400">{form.formState.errors.pillars[index]?.name?.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`pillar-desc-${field.id}`}>Description (optional)</Label>
                      <Input id={`pillar-desc-${field.id}`} {...form.register(`pillars.${index}.description`)} placeholder="What this pillar covers" />
                    </div>
                  </div>
                </div>
              ))}
              {form.formState.errors.pillars?.message && <p className="text-sm text-red-400">{form.formState.errors.pillars.message}</p>}
              <Button variant="outline" onClick={() => append({ id: createId(), name: "", description: "" })} disabled={fields.length >= 5}>
                <Plus className="size-4" aria-hidden="true" /> Add pillar
              </Button>
              <p className="text-xs text-muted-foreground">Add up to 5 pillars. Drag cards to reorder.</p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <Label>Tone</Label>
                <div className="flex flex-wrap gap-2">
                  {tones.map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => form.setValue("tone", tone, { shouldValidate: true })}
                      className={cn("rounded-full border px-3 py-1.5 text-sm", values.tone === tone ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent")}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="audience">Audience</Label>
                <Textarea id="audience" {...form.register("audience")} placeholder="Who are you speaking to?" />
                {form.formState.errors.audience && <p className="text-sm text-red-400">{form.formState.errors.audience.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="brandFooter">Brand footer for posters</Label>
                <Input id="brandFooter" {...form.register("brandFooter")} placeholder="YOUR NAME | BRAND" />
                {form.formState.errors.brandFooter && <p className="text-sm text-red-400">{form.formState.errors.brandFooter.message}</p>}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Connect the platforms you want to publish to. You can change this later in Settings.</p>
              {connections.map((c) => (
                <PlatformConnectCard
                  key={c.platform}
                  connection={c}
                  loading={connectLoading === c.platform}
                  onConnect={onConnect}
                  onDisconnect={onDisconnect}
                />
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <ApiKeyInput
                value={values.apiKey || ""}
                onChange={(v) => { form.setValue("apiKey", v, { shouldValidate: true }); setKeyTest(null); }}
                configuredLast4={savedKeyLast4}
                error={form.formState.errors.apiKey?.message}
              />
              <p className="text-sm text-muted-foreground">
                Get a key from{" "}
                <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                  Google AI Studio <ExternalLink className="inline size-3.5" aria-hidden="true" />
                </a>. Your key is stored encrypted and used only to generate your content.
              </p>
              <div className="flex items-center gap-3">
                <Button variant="outline" onClick={handleTestKey} disabled={testingKey}>
                  {testingKey ? "Testing..." : "Test key"}
                </Button>
                {keyTest && (
                  <p className={cn("text-sm", keyTest.ok ? "text-emerald-400" : "text-red-400")}>{keyTest.message}</p>
                )}
              </div>
              <div className="rounded-lg border bg-muted/20 p-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">Privacy note</p>
                <p className="mt-1">We never show your full key after saving. For now, this demo keeps it only in memory during the mock session.</p>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <Label>Days</Label>
                <div className="flex flex-wrap gap-2">
                  {DAY_OPTIONS.map((d) => {
                    const selected = values.scheduleDays?.includes(d.value);
                    return (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => {
                          const current = form.getValues("scheduleDays") || [];
                          const nextDays = selected ? current.filter((x) => x !== d.value) : [...current, d.value];
                          form.setValue("scheduleDays", nextDays, { shouldValidate: true });
                        }}
                        className={cn("rounded-full border px-3 py-1.5 text-sm", selected ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent")}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
                {form.formState.errors.scheduleDays && <p className="text-sm text-red-400">{form.formState.errors.scheduleDays.message}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="scheduleTime">Time of day</Label>
                  <Input id="scheduleTime" type="time" {...form.register("scheduleTime")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <select
                    id="timezone"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    {...form.register("timezone")}
                  >
                    {TIMEZONE_OPTIONS.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                  </select>
                </div>
              </div>
              <div className="rounded-lg border bg-primary/5 p-4 text-sm">
                <p className="font-medium text-primary">Schedule preview</p>
                <p className="mt-1 text-muted-foreground">{schedulePreview}</p>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <ReviewRow label="Niche" value={values.niche} onEdit={() => setStep(0)} />
              <ReviewRow label="Pillars" value={values.pillars.map((p) => p.name).filter(Boolean).join(", ") || "—"} onEdit={() => setStep(1)} />
              <ReviewRow label="Voice" value={`${values.tone} · ${values.audience || "—"}`} onEdit={() => setStep(2)} />
              <ReviewRow label="Accounts" value={connections.map((c) => `${c.platform}: ${c.status}`).join(", ")} onEdit={() => setStep(3)} />
              <ReviewRow label="API key" value={savedKeyLast4 ? `Saved key ending in ${savedKeyLast4}` : values.apiKey ? "Ready to save" : "Not provided"} onEdit={() => setStep(4)} />
              <ReviewRow label="Schedule" value={schedulePreview} onEdit={() => setStep(5)} />
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">Ready to launch?</p>
                <p className="mt-1">You can pause automation, edit settings, or disconnect accounts at any time.</p>
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-between">
            <Button variant="outline" onClick={back} disabled={step === 0 || launching}>
              <ArrowLeft className="size-4" aria-hidden="true" /> Back
            </Button>
            {step < steps.length - 1 ? (
              <Button onClick={next}>
                Next <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button onClick={launch} disabled={launching}>
                <Rocket className="size-4" aria-hidden="true" /> {launching ? "Launching..." : "Launch automation"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function stepDescription(step: number) {
  switch (step) {
    case 0: return "Tell us what you create content about.";
    case 1: return "Pick the themes your content should rotate through.";
    case 2: return "Set the tone and audience for your brand.";
    case 3: return "Connect the platforms you want to publish to.";
    case 4: return "Bring your own Gemini key so generation stays in your control.";
    case 5: return "Choose when your content should go out.";
    case 6: return "Review your setup before launching.";
    default: return "";
  }
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border bg-background/30 p-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-1 text-sm text-muted-foreground">{value}</p>
      </div>
      <Button variant="ghost" size="sm" onClick={onEdit} aria-label={`Edit ${label}`}>
        Edit
      </Button>
    </div>
  );
}
