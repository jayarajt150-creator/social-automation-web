import { describe, expect, it } from "vitest";
import { formatSchedulePreview, getNextPostDates } from "./schedule";

describe("schedule preview calculation", () => {
  it("returns next 3 scheduled dates in timezone", () => {
    const schedule = { days: [2, 4, 0], time: "17:00", timezone: "Asia/Kolkata" }; // Tue, Thu, Sun
    const from = new Date("2026-11-30T00:00:00.000Z"); // Mon
    const dates = getNextPostDates(schedule, 3, from);
    expect(dates).toHaveLength(3);
    const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false });
    expect(fmt.format(dates[0])).toContain("Tue");
    expect(fmt.format(dates[1])).toContain("Thu");
    expect(fmt.format(dates[2])).toContain("Sun");
  });

  it("formats preview string", () => {
    const schedule = { days: [2], time: "17:00", timezone: "UTC" };
    const from = new Date("2026-11-30T00:00:00.000Z");
    const preview = formatSchedulePreview(schedule, 1, from);
    expect(preview).toContain("Next 1 posts:");
    expect(preview).toContain("Tue");
  });

  it("returns empty message when no days selected", () => {
    expect(formatSchedulePreview({ days: [], time: "17:00", timezone: "UTC" }, 3, new Date())).toContain("Select at least one day");
  });
});
