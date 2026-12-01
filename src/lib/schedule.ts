import type { ScheduleConfig } from "./types";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function getNextPostDates(schedule: ScheduleConfig, count = 3, from = new Date()): Date[] {
  if (schedule.days.length === 0) return [];
  const [hh, mm] = schedule.time.split(":").map(Number);
  const days = [...new Set(schedule.days)].sort((a, b) => a - b);
  const results: Date[] = [];

  // Work in the target timezone by using Intl parts
  const base = new Date(from);
  for (let i = 0; i < 366 && results.length < count; i++) {
    const candidate = new Date(base);
    candidate.setDate(base.getDate() + i);
    const parts = getZonedParts(candidate, schedule.timezone);
    const day = parts.weekday;
    if (!days.includes(day)) continue;
    const slot = makeDateInTimezone(parts.year, parts.month, parts.day, hh, mm, schedule.timezone);
    if (slot.getTime() <= from.getTime()) continue;
    results.push(slot);
  }
  return results;
}

function getZonedParts(date: Date, timeZone: string) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) if (p.type !== "literal") map[p.type] = p.value;
  const weekdayShort = map.weekday;
  const weekday = DAY_NAMES.indexOf(weekdayShort as (typeof DAY_NAMES)[number]);
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    weekday: weekday === -1 ? 0 : weekday,
  };
}

function makeDateInTimezone(year: number, month: number, day: number, hour: number, minute: number, timeZone: string) {
  // Find UTC time whose representation in timeZone matches the desired wall-clock time.
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const offset = getTimezoneOffsetMinutes(utcGuess, timeZone);
  return new Date(utcGuess.getTime() - offset * 60_000);
}

function getTimezoneOffsetMinutes(date: Date, timeZone: string) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) if (p.type !== "literal") map[p.type] = p.value;
  const asUTC = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour === "24" ? "0" : map.hour),
    Number(map.minute),
    Number(map.second),
  );
  return (asUTC - date.getTime()) / 60_000;
}

export function formatSchedulePreview(schedule: ScheduleConfig, count = 3, from = new Date()): string {
  const dates = getNextPostDates(schedule, count, from);
  if (dates.length === 0) return "Select at least one day to see your next posts.";
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: schedule.timezone,
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
  const tzShort = getTimezoneShortName(schedule.timezone, dates[0]);
  return `Next ${dates.length} posts: ${dates.map((d) => `${fmt.format(d)} ${tzShort}`).join(", ")}`;
}

function getTimezoneShortName(timeZone: string, date: Date) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "short" }).formatToParts(date);
    return parts.find((p) => p.type === "timeZoneName")?.value ?? timeZone;
  } catch {
    return timeZone;
  }
}

export const DAY_OPTIONS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
];

export const TIMEZONE_OPTIONS = [
  "Asia/Kolkata",
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Singapore",
  "Australia/Sydney",
];
