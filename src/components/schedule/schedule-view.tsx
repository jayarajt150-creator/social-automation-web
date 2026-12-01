"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Clock, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorState } from "@/components/shared/error-state";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import { useToast } from "@/components/ui/toast";
import { getSchedule, saveSchedule } from "@/lib/api";
import { DAY_OPTIONS, TIMEZONE_OPTIONS, formatSchedulePreview } from "@/lib/schedule";
import { cn } from "@/lib/utils";

export function ScheduleView() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const scheduleQ = useQuery({ queryKey: ["schedule"], queryFn: getSchedule });
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState<number[]>([]);
  const [time, setTime] = useState("17:00");
  const [timezone, setTimezone] = useState("UTC");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => { setNow(new Date()); }, []);

  useEffect(() => {
    if (scheduleQ.data) {
      setDays(scheduleQ.data.days);
      setTime(scheduleQ.data.time);
      setTimezone(scheduleQ.data.timezone);
    }
  }, [scheduleQ.data]);

  const saveMut = useMutation({
    mutationFn: () => saveSchedule({ days, time, timezone }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["schedule"] });
      toast({ title: "Schedule saved", variant: "success" });
      setOpen(false);
    },
    onError: () => toast({ title: "Could not save schedule", variant: "error" }),
  });

  const preview = useMemo(() => now ? formatSchedulePreview({ days, time, timezone }, 3, now) : "Calculating schedule...", [days, time, timezone, now]);

  if (scheduleQ.isLoading) return <CardSkeleton />;
  if (scheduleQ.error) return <ErrorState onRetry={() => scheduleQ.refetch()} />;

  const schedule = scheduleQ.data!;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Schedule</h1>
          <p className="mt-1 text-muted-foreground">See when your automation posts and adjust the cadence.</p>
        </div>
        <Button onClick={() => setOpen(true)}><CalendarDays className="size-4" aria-hidden="true" /> Edit schedule</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly view</CardTitle>
          <CardDescription>{now ? formatSchedulePreview(schedule, 3, now) : "Calculating schedule..."}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {DAY_OPTIONS.map((day) => {
              const active = schedule.days.includes(day.value);
              return (
                <div key={day.value} className={cn("rounded-lg border p-4 min-h-[120px]", active ? "border-primary/30 bg-primary/5" : "bg-background/20")}>
                  <p className="text-sm font-medium">{day.label}</p>
                  {active ? (
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs text-primary">
                      <Clock className="size-3.5" aria-hidden="true" /> {schedule.time}
                    </div>
                  ) : (
                    <p className="mt-4 text-xs text-muted-foreground">No slot</p>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen} title="Edit schedule" description="Update the same schedule controls used during onboarding.">
        <div className="space-y-5">
          <div className="space-y-2">
            <Label>Days</Label>
            <div className="flex flex-wrap gap-2">
              {DAY_OPTIONS.map((d) => {
                const selected = days.includes(d.value);
                return (
                  <button key={d.value} type="button" onClick={() => setDays(selected ? days.filter((x) => x !== d.value) : [...days, d.value])} className={cn("rounded-full border px-3 py-1.5 text-sm", selected ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent")}>
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-time">Time of day</Label>
              <Input id="edit-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-tz">Timezone</Label>
              <select id="edit-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {TIMEZONE_OPTIONS.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
              </select>
            </div>
          </div>
          <div className="rounded-lg border bg-primary/5 p-4 text-sm">
            <p className="font-medium text-primary">Preview</p>
            <p className="mt-1 text-muted-foreground">{preview}</p>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => saveMut.mutate()} disabled={saveMut.isPending || days.length === 0}>
              <Save className="size-4" aria-hidden="true" /> {saveMut.isPending ? "Saving..." : "Save schedule"}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
